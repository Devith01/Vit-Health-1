import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * Shared PrismaClient singleton using Neon's pooled DATABASE_URL so hot reloads
 * and service modules reuse one connection pool rather than opening 12+ pools.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: env.DATABASE_URL || undefined,
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
