import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool } from "pg";
import { Pool as NeonPool } from "@neondatabase/serverless";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL!;

// Choose the correct adapter based on the environment
let adapter;
if (process.env.NEXT_RUNTIME === "edge" || process.env.NODE_ENV === "production") {
  // Use Neon for Edge/Production (Cloudflare Pages)
  const pool = new NeonPool({ connectionString });
  adapter = new PrismaNeon(pool as any);
} else {
  // Use pg for Node.js (Local development)
  const pool = new Pool({ connectionString });
  adapter = new PrismaPg(pool);
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
