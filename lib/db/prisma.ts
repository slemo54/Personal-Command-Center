import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  __pccPrisma?: PrismaClient;
};

export function getPrisma(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;

  if (!globalForPrisma.__pccPrisma) {
    globalForPrisma.__pccPrisma = new PrismaClient();
  }

  return globalForPrisma.__pccPrisma;
}


