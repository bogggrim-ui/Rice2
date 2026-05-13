import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  
  if (!connectionString) {
    // During build on Netlify, if vars are missing, we log a warning but don't crash
    // to allow build to potentially continue if some pages don't need DB.
    console.warn("⚠️ DATABASE_URL or DIRECT_URL is not defined. Prisma initialization will fallback to standard mode.");
    return new PrismaClient({
      log: ["error"],
    });
  }

  const isSqlite = connectionString.startsWith("file:");

  if (isSqlite) {
    console.log("ℹ️ Using SQLite database (Native Client)");
    return new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });
  }

  try {
    // Use standard pg Pool for Postgres
    const pool = new pg.Pool({ 
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: process.env.NODE_ENV === "production" ? 10000 : 2000,
    });
    
    const adapter = new PrismaPg(pool);
    
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });
  } catch (error) {
    console.error("❌ Failed to initialize Prisma with adapter:", error);
    return new PrismaClient({
      log: ["error"],
    });
  }
};

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma: PrismaClient = (globalForPrisma.prisma as PrismaClient) ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
