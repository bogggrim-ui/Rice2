import { prisma } from "@/infrastructure/database/client";

/**
 * Service for predicting consumption patterns.
 */
export class RefillService {
  /**
   * Predicts the next purchase date for a user.
   * Logic: (Sum of weight purchased) / (Days between first/last order) = Daily Consumption.
   * Remaining = Last Purchase Weight - (Daily Consumption * Days since last purchase).
   */
  async getPredictedRefillDate(userId: string) {
    const orders = await prisma.order.findMany({
      where: { 
        userId, 
        status: "COMPLETED" 
      },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "asc" }
    });

    if (orders.length < 2) {
      // Default: Assume 500g/day for family of 4 if no history
      return { 
        isEstimated: true, 
        prediction: "Cần thêm dữ liệu đơn hàng để dự báo chính xác." 
      };
    }

    const firstOrderDate = orders[0].createdAt;
    const lastOrderDate = orders[orders.length - 1].createdAt;
    const totalDays = (lastOrderDate.getTime() - firstOrderDate.getTime()) / (1000 * 3600 * 24);
    
    if (totalDays < 1) return { isEstimated: true, prediction: "Đơn hàng quá gần nhau." };

    let totalKg = 0;
    orders.forEach((o) => {
      o.items.forEach((item) => {
        const kg = Number(item.product?.weightKg) || 10;
        totalKg += kg * item.quantity;
      });
    });

    const dailyUsage = totalKg / totalDays;
    const lastOrderKg = orders[orders.length - 1].items.reduce(
      (s, i) => s + (Number(i.product?.weightKg) || 10) * i.quantity,
      0
    );
    const daysSinceLast = (Date.now() - lastOrderDate.getTime()) / (1000 * 3600 * 24);
    
    const daysRemaining = (lastOrderKg / dailyUsage) - daysSinceLast;
    const predictedDate = new Date();
    predictedDate.setDate(predictedDate.getDate() + Math.max(1, Math.round(daysRemaining)));

    return {
      isEstimated: false,
      dailyUsageKg: dailyUsage.toFixed(2),
      daysRemaining: Math.round(daysRemaining),
      refillDate: predictedDate
    };
  }
}
