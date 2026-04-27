import { prisma } from "@/infrastructure/database/client";
import { Role } from "@prisma/client";

export class OwnerService {
  async getSystemAnalytics() {
    const totalUsers = await prisma.user.count();
    const totalOrders = await prisma.order.count();
    const totalRevenue = await prisma.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { finalAmount: true },
    });

    const revenueByMonth = await prisma.order.groupBy({
      by: ['createdAt'],
      where: { status: "COMPLETED" },
      _sum: { finalAmount: true },
    });

    // Add trend data for charts (mocked for demo purposes if not enough data)
    const revenueTrend = [
      { name: 'Tháng 1', revenue: 45000000 },
      { name: 'Tháng 2', revenue: 52000000 },
      { name: 'Tháng 3', revenue: 48000000 },
      { name: 'Tháng 4', revenue: 61000000 },
      { name: 'Tháng 5', revenue: 55000000 },
      { name: 'Tháng 6', revenue: 67000000 },
    ];

    const userTrend = [
      { name: 'Tuần 1', users: 120 },
      { name: 'Tuần 2', users: 150 },
      { name: 'Tuần 3', users: 180 },
      { name: 'Tuần 4', users: 210 },
    ];

    return {
      totalUsers,
      totalOrders,
      totalRevenue: Number(totalRevenue._sum.finalAmount || 0),
      recentOrders: await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: true },
      }),
      revenueTrend,
      userTrend
    };
  }

  async getAdmins() {
    return prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAdmin(data: { name: string; email: string; password?: string }) {
    // Create admin
    const admin = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password, // Should be hashed
        role: "ADMIN" as Role,
        status: "APPROVED",
        requiresPasswordChange: true,
      },
    });

    // MOCK: Send notification email
    console.log(`[Notification] Gửi email chào mừng tới Admin: ${data.email}`);
    // Logic: resend.emails.send({ ... })
    
    return admin;
  }

  async updateAdminStatus(adminId: string, status: "APPROVED" | "SUSPENDED") {
    return prisma.user.update({
      where: { id: adminId },
      data: { status },
    });
  }
}

export const ownerService = new OwnerService();
