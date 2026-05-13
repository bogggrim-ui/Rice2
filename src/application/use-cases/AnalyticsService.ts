import { prisma } from "../../infrastructure/database/client";

export class AnalyticsService {
  /**
   * Get global stats for Admin Dashboard
   */
  async getGlobalStats() {
    const [totalRevenue, totalCommissions, userCount, orderCount] = await Promise.all([
      prisma.order.aggregate({
        _sum: { finalAmount: true },
        where: { status: { in: ["PAID", "PROCESSING", "SHIPPING", "COMPLETED"] } }
      }),
      prisma.commission.aggregate({
        _sum: { amount: true }
      }),
      prisma.user.count(),
      prisma.order.count({
        where: { status: { in: ["PAID", "PROCESSING", "SHIPPING", "COMPLETED"] } }
      })
    ]);

    return {
      revenue: Number(totalRevenue._sum.finalAmount || 0),
      commissions: Number(totalCommissions._sum.amount || 0),
      users: userCount,
      orders: orderCount
    };
  }

  /**
   * Get stats for a specific member
   */
  async getMemberStats(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: { select: { downlines: true } }
      }
    });

    if (!user) {
      return {
        balance: 0,
        pendingBalance: 0,
        networkSize: 0,
        totalEarned: 0,
      };
    }

    const totalEarned = await prisma.commission.aggregate({
      _sum: { amount: true },
      where: { userId, status: "COMPLETED" }
    });

    return {
      balance: Number(user.balance || 0),
      pendingBalance: Number(user.pendingBalance || 0),
      networkSize: user._count.downlines || 0,
      totalEarned: Number(totalEarned._sum.amount || 0)
    };
  }

  async getDownlines(userId: string) {
    return prisma.user.findMany({
      where: { uplineId: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });
  }

  async getRecentCommissions(userId: string) {
    const rows = await prisma.commission.findMany({
      where: { userId },
      include: {
        order: { select: { id: true, orderNumber: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    return rows.filter((c) => c.order != null).slice(0, 5);
  }
}
