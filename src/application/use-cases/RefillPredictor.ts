import { prisma } from "../../infrastructure/database/client";

export class RefillPredictor {
  /**
   * PREDICTION ALGORITHM:
   * 1. Get last 5 orders of a specific product for a user.
   * 2. Calculate average days between orders.
   * 3. Adjust for quantity (kg).
   * 4. Predict next refill date.
   */
  async predictNextRefill(userId: string, productId: string) {
    const orders = await prisma.order.findMany({
      where: {
        userId,
        status: "COMPLETED",
        items: { some: { productId } }
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 5
    });

    if (orders.length < 2) return null;

    let totalDays = 0;
    let totalKg = 0;

    for (let i = 0; i < orders.length - 1; i++) {
        const diffTime = Math.abs(orders[i].createdAt.getTime() - orders[i+1].createdAt.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        const item = orders[i].items.find((it: any) => it.productId === productId);
        const qty = item ? item.quantity : 1;
        
        // Normalize days by kg (e.g. if 10kg lasts 30 days, 1kg lasts 3 days)
        totalDays += diffDays;
        totalKg += qty;
    }

    const avgDaysPerKg = totalDays / totalKg;
    const lastOrder = orders[0];
    const lastItem = lastOrder.items.find((it: any) => it.productId === productId);
    const lastQty = lastItem ? lastItem.quantity : 1;

    // Estimate: Last quantity * avg days per kg
    const estimatedDaysRemaining = lastQty * avgDaysPerKg;
    const predictionDate = new Date(lastOrder.createdAt.getTime() + estimatedDaysRemaining * 24 * 60 * 60 * 1000);

    return {
      productId,
      predictionDate,
      confidence: orders.length >= 3 ? "HIGH" : "MEDIUM"
    };
  }

  /**
   * Get all users due for a refill in the next 3 days.
   */
  async getDueRefills() {
    // In a real system, we would run this as a cron job
    // and query all active customers.
    return [];
  }
}
