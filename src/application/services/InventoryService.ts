import { prisma } from "../../infrastructure/database/client";
import { AuditService } from "../use-cases/AuditService";

const auditService = new AuditService();

export class InventoryService {
  /**
   * INVENTORY HEALTH CHECK:
   * 1. Finds all AVAILABLE batches.
   * 2. If modern date > expiryDate, mark as EXPIRED.
   * 3. If expiryDate within 30 days, mark as EXPIRING_SOON (metadata).
   */
  async checkExpiringBatches() {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    // 1. Mark strictly expired
    const expiredResult = await prisma.inventoryBatch.updateMany({
      where: {
        status: "AVAILABLE",
        expiryDate: { lt: now }
      },
      data: {
        status: "EXPIRED"
      }
    });

    if (expiredResult.count > 0) {
      await auditService.logAction(
        "SYSTEM",
        "BATCHES_EXPIRED",
        "InventoryBatch",
        "MULTIPLE",
        { count: expiredResult.count }
      );
    }

    // 2. Find batches expiring soon
    const expiringSoon = await prisma.inventoryBatch.findMany({
      where: {
        status: "AVAILABLE",
        expiryDate: {
          gt: now,
          lt: thirtyDaysFromNow
        }
      },
      include: { product: true }
    });

    return {
      expiredCount: expiredResult.count,
      expiringSoonList: expiringSoon.map(b => ({
        id: b.id,
        product: b.product.name,
        expiryDate: b.expiryDate,
        quantity: b.quantity
      }))
    };
  }

  /**
   * Get global inventory levels by product.
   */
  async getStockLevels() {
    const levels = await prisma.inventoryBatch.groupBy({
      by: ["productId"],
      where: { status: "AVAILABLE" },
      _sum: { quantity: true }
    });

    return levels;
  }
}
