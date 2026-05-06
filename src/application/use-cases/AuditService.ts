import { prisma as globalPrisma } from "../../infrastructure/database/client";
import { IAuditService } from "@/application/interfaces/services";

export class AuditService implements IAuditService {
  constructor(private context: { userId?: string | null; ipAddress?: string } = {}) {}

  /**
   * DEPTH: High. Automatically merges context and enriches metadata.
   */
  withContext(context: { userId?: string | null; ipAddress?: string }): IAuditService {
    return new AuditService({ ...this.context, ...context });
  }

  async logAction(
    userId: string | null,
    action: string,
    entityType: string,
    entityId: string,
    metadata?: any,
    tx?: any, // Support transaction
    severity: "INFO" | "WARN" | "CRITICAL" = "INFO",
    ipAddress?: string
  ) {
    try {
      const finalUserId = userId || this.context.userId || null;
      const finalIp = ipAddress || this.context.ipAddress;
      const client = tx || globalPrisma;
      
      const enrichedMetadata = {
        ...metadata,
        _system: {
          timestamp: new Date().toISOString(),
          environment: process.env.NODE_ENV,
          version: "2.0.0"
        }
      };

      return await client.auditLog.create({
        data: {
          userId: finalUserId,
          action,
          entityType,
          entityId,
          severity,
          metadata: enrichedMetadata,
          ipAddress: finalIp
        }
      });
    } catch (error) {
      console.error("Failed to write audit log:", error);
    }
  }

  async getRecentLogs(limit = 50) {
    return globalPrisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: "desc" }
    });
  }
}
