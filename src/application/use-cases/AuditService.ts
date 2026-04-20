import { prisma } from "../../infrastructure/database/client";

export class AuditService {
  /**
   * Log a security or business critical action
   */
  async logAction(
    userId: string | null,
    action: string,
    entityType: string,
    entityId: string,
    metadata?: any,
    ipAddress?: string
  ) {
    try {
      return await prisma.auditLog.create({
        data: {
          userId,
          action,
          entityType,
          entityId,
          metadata: metadata || {},
          ipAddress
        }
      });
    } catch (error) {
      console.error("Failed to write audit log:", error);
      // We don't throw here to prevent blocking the main business logic
      // in case of logging failure, but in high-sec apps we might.
    }
  }

  /**
   * Fetch recent logs for Admin Dashboard
   */
  async getRecentLogs(limit = 50) {
    return prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        // userId: true would be nice but AuditLog table stores string ID only
      }
    });
  }
}
