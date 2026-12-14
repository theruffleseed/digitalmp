import { PrismaNeon } from "@prisma/adapter-neon";
import {
  PrismaClient as NodePrismaClient,
} from "@/generated/prisma-node/client";
import {
  PrismaClient as WorkerdPrismaClient,
} from "@/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const isWorkerd =
  typeof (globalThis as { WebSocketPair?: unknown }).WebSocketPair !==
  "undefined";

const globalForPrisma = globalThis as unknown as {
  prismaRuntime?: NodePrismaClient;
};

function createPrismaClient() {
  const adapter = new PrismaNeon({ connectionString });
  if (isWorkerd) {
    return new WorkerdPrismaClient({ adapter }) as unknown as NodePrismaClient;
  }
  return new NodePrismaClient({ adapter });
}

/**
 * Runtime-aware Prisma client.
 * - Node (Next.js, seed scripts): nodejs client
 * - Cloudflare Workers/vinext: workerd client
 */
export const prisma =
  globalForPrisma.prismaRuntime ?? createPrismaClient();

if (process.env.NODE_ENV !== "production" || isWorkerd) {
  globalForPrisma.prismaRuntime = prisma;
}
