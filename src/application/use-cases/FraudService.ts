import { prisma } from "../../infrastructure/database/client";
import { IAuditService } from "@/application/interfaces/services";

export class FraudService {
  constructor(private auditService: IAuditService) {}
  /**
   * SELF-BOOSTING DETECTION:
   * Detects if an affiliate accounts for a sudden spike of orders (>10) 
   * to the same location cluster (GPS +/- 0.001) within a short window (48h).
   */
  async detectSelfBoosting(orderId: string): Promise<boolean> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { userId: true, latitude: true, longitude: true, createdAt: true }
    });

    if (!order || !order.latitude || !order.longitude) return false;

    const fortyEightHoursAgo = new Date(order.createdAt.getTime() - 48 * 60 * 60 * 1000);

    // Find other orders by the same user within 48h to roughly the same GPS
    const clusterCount = await prisma.order.count({
      where: {
        userId: order.userId,
        createdAt: { gte: fortyEightHoursAgo },
        latitude: {
          gte: Number(order.latitude) - 0.001,
          lte: Number(order.latitude) + 0.001,
        },
        longitude: {
          gte: Number(order.longitude) - 0.001,
          lte: Number(order.longitude) + 0.001,
        },
      }
    });

    if (clusterCount > 10) {
      await this.auditService.logAction(
        order.userId,
        "FRAUD_DETECTED",
        "Order",
        orderId,
        { type: "SELF_BOOSTING", count: clusterCount }
      );
      // In production, we might flag the user as ON_HOLD or BLOCK withdrawals
      return true;
    }

    return false;
  }

  /**
   * IDENTITY DUPLICATION CHECK:
   * Ensures CCCD (ID Card) hash or Bank Account hash isn't already used.
   */
  /**
   * True if another user already completed verification with the same CCCD or bank fingerprint.
   * @param excludeEntityId — usually the User id being verified; skips that user's own prior audit rows.
   */
  async checkIdentityDuplicate(
    cccdHash: string,
    bankAccountHash: string | null,
    excludeEntityId?: string
  ): Promise<boolean> {
    const orFilters = [{ metadata: { path: ["cccdHash"], equals: cccdHash } }];
    if (bankAccountHash) {
      orFilters.push({ metadata: { path: ["bankHash"], equals: bankAccountHash } });
    }

    const duplicate = await prisma.auditLog.findFirst({
      where: {
        action: "IDENTITY_VERIFIED",
        ...(excludeEntityId ? { NOT: { entityId: excludeEntityId } } : {}),
        OR: orFilters,
      },
    });

    return !!duplicate;
  }
}
