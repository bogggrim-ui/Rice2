import { IInventoryPredictor } from "@/application/interfaces/inventory-analytics";
import { prisma } from "@/infrastructure/database/client";
import { InventoryStatus, OrderStatus } from "@prisma/client";

const MS_DAY = 86400000;

export class InventoryPredictor implements IInventoryPredictor {
  async getHealth(productId: string, warehouseId?: string): Promise<{
    status: string;
    stockLevel: string;
    daysOfSupply: number | null;
    availableQty: number;
    expiringWithin30d: number;
  }> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * MS_DAY);
    const soon = new Date(Date.now() + 30 * MS_DAY);

    const batchWhere = {
      productId,
      status: InventoryStatus.AVAILABLE,
      ...(warehouseId ? { warehouseId } : {}),
    };

    const batches = await prisma.batch.findMany({
      where: batchWhere,
      select: { quantity: true, expiryDate: true },
    });

    const availableQty = batches.reduce((s, b) => s + b.quantity, 0);
    const expiringWithin30d = batches.filter((b) => b.expiryDate <= soon).reduce((s, b) => s + b.quantity, 0);

    const soldAgg = await prisma.orderItem.aggregate({
      where: {
        productId,
        order: {
          status: { in: [OrderStatus.COMPLETED, OrderStatus.DELIVERED] },
          updatedAt: { gte: thirtyDaysAgo },
        },
      },
      _sum: { quantity: true },
    });

    const sold30d = Number(soldAgg._sum.quantity ?? 0);
    const dailyVelocity = sold30d / 30;
    const daysOfSupply =
      dailyVelocity > 0 && availableQty > 0 ? Math.floor(availableQty / dailyVelocity) : null;

    let stockLevel = "UNKNOWN";
    if (availableQty === 0) stockLevel = "OUT";
    else if (daysOfSupply !== null && daysOfSupply < 7) stockLevel = "LOW";
    else if (daysOfSupply !== null && daysOfSupply < 21) stockLevel = "TIGHT";
    else if (availableQty > 0) stockLevel = "NORMAL";

    let status = "UNKNOWN";
    if (availableQty === 0) status = "OUT_OF_STOCK";
    else if (expiringWithin30d > availableQty * 0.5 && availableQty > 0) status = "EXPIRY_RISK";
    else if (stockLevel === "LOW") status = "LOW_STOCK";
    else status = "HEALTHY";

    return { status, stockLevel, daysOfSupply, availableQty, expiringWithin30d };
  }

  async getWarehouseSummary(warehouseId: string): Promise<{
    totalBatches: number;
    healthyRatio: number;
    expiringSoon: number;
  }> {
    const soon = new Date(Date.now() + 30 * MS_DAY);

    const batches = await prisma.batch.findMany({
      where: { warehouseId, status: InventoryStatus.AVAILABLE },
      select: { expiryDate: true, quantity: true },
    });

    const totalBatches = batches.length;
    if (totalBatches === 0) {
      return { totalBatches: 0, healthyRatio: 0, expiringSoon: 0 };
    }

    const expiringSoon = batches.filter((b) => b.expiryDate <= soon).length;
    const healthyRatio = (totalBatches - expiringSoon) / totalBatches;

    return { totalBatches, healthyRatio, expiringSoon };
  }
}
