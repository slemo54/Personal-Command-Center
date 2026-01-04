import { PrismaClient } from "@prisma/client";
import { beforeAll, beforeEach, afterAll, describe, expect, it } from "vitest";

import { createPrismaAuthStore } from "./prismaStore";
import { createSessionToken } from "./tokens";
import type { SessionToken } from "./types";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  describe("prisma auth store (integration)", () => {
    it.skip("skipped: DATABASE_URL non impostata", () => {});
  });
} else {
  describe("prisma auth store (integration)", () => {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });

  const store = createPrismaAuthStore(prisma);

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("crea e trova utente per email (case-insensitive)", async () => {
    expect(await store.getUserCount()).toBe(0);

    const user = await store.createUser({
      email: "me@example.com",
      passwordHash: "hash",
    });

    expect(await store.getUserCount()).toBe(1);

    const found = await store.findUserByEmail("ME@EXAMPLE.COM");
    expect(found?.id).toBe(user.id);
  });

  it("session scaduta non è valida", async () => {
    const user = await store.createUser({
      email: "me@example.com",
      passwordHash: "hash",
    });

    const token = createSessionToken();
    await store.createSession({
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() - 1000),
    });

    const session = await store.findSessionByToken(token as SessionToken);
    expect(session).toBe(null);
  });
  });
}


