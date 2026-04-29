// @ts-ignore
import * as PrismaClient from "@prisma/client";

/**
 * Robust way to access Prisma namespace across different environments/versions.
 */
export const Prisma = (PrismaClient as any).Prisma || (PrismaClient as any).default?.Prisma;

/**
 * Exported Decimal type for convenience.
 */
export type Decimal = any; 
