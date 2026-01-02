import type { PrismaClient } from "@prisma/client";

import type { AuthStore, Session, SessionToken, User, UserId } from "./types";

function asUserId(value: string): UserId {
  return value as UserId;
}

function asSessionToken(value: string): SessionToken {
  return value as SessionToken;
}

function toUser(row: {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}): User {
  return {
    id: asUserId(row.id),
    email: row.email,
    passwordHash: row.passwordHash,
    createdAt: row.createdAt,
  };
}

function toSession(row: {
  token: string;
  userId: string;
  createdAt: Date;
  expiresAt: Date;
}): Session {
  return {
    token: asSessionToken(row.token),
    userId: asUserId(row.userId),
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
  };
}

export function createPrismaAuthStore(prisma: PrismaClient): AuthStore {
  return {
    async getUserCount() {
      return await prisma.user.count();
    },

    async createUser(input) {
      const row = await prisma.user.create({
        data: {
          email: input.email.toLowerCase(),
          passwordHash: input.passwordHash,
        },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          createdAt: true,
        },
      });

      return toUser(row);
    },

    async findUserByEmail(email) {
      const row = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          createdAt: true,
        },
      });
      return row ? toUser(row) : null;
    },

    async createSession(input) {
      const row = await prisma.session.create({
        data: {
          token: input.token,
          userId: input.userId,
          expiresAt: input.expiresAt,
        },
        select: {
          token: true,
          userId: true,
          createdAt: true,
          expiresAt: true,
        },
      });

      return toSession(row);
    },

    async findSessionByToken(token) {
      const row = await prisma.session.findUnique({
        where: { token: token as string },
        select: {
          token: true,
          userId: true,
          createdAt: true,
          expiresAt: true,
        },
      });
      if (!row) return null;
      if (row.expiresAt.getTime() <= Date.now()) return null;
      return toSession(row);
    },

    async deleteSessionByToken(token) {
      await prisma.session.deleteMany({
        where: { token: token as string },
      });
    },
  };
}


