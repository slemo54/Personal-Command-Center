import type { AuthStore } from "./types";
import { createMemoryAuthStore } from "./memoryStore";
import { createPrismaAuthStore } from "./prismaStore";
import { getPrisma } from "@/lib/db/prisma";

let store: AuthStore | null = null;

export function getAuthStore(): AuthStore {
  if (!store) {
    const prisma = getPrisma();
    store = prisma ? createPrismaAuthStore(prisma) : createMemoryAuthStore();
  }
  return store;
}


