import { prisma } from "@/infrastructure/database/client";
import {
  AdminGrantEventType,
  MemberVerificationStatus,
  Role,
} from "@prisma/client";
import { endOfWeek, format, startOfWeek, subWeeks } from "date-fns";
import { vi } from "date-fns/locale";

function monthBuckets(count: number) {
  const now = new Date();
  const buckets: { label: string; start: Date; end: Date }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
    buckets.push({
      label: format(start, "MMM yyyy", { locale: vi }),
      start,
      end,
    });
  }
  return buckets;
}

export class OwnerService {
  async getSystemAnalytics() {
    const totalUsers = await prisma.user.count();
    const totalOrders = await prisma.order.count();
    const totalRevenue = await prisma.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { finalAmount: true },
    });

    const monthKeys = monthBuckets(6);
    const rangeStart = monthKeys[0].start;

    const completedInRange = await prisma.order.findMany({
      where: {
        status: "COMPLETED",
        createdAt: { gte: rangeStart },
      },
      select: { createdAt: true, finalAmount: true },
    });

    const revenueTrend = monthKeys.map(({ label, start, end }) => {
      const revenue = completedInRange
        .filter((o) => o.createdAt >= start && o.createdAt <= end)
        .reduce((s, o) => s + Number(o.finalAmount), 0);
      return { name: label, revenue };
    });

    const userTrend: { name: string; users: number }[] = [];
    for (let w = 3; w >= 0; w--) {
      const ref = subWeeks(new Date(), w);
      const start = startOfWeek(ref, { weekStartsOn: 1 });
      const end = endOfWeek(ref, { weekStartsOn: 1 });
      const users = await prisma.user.count({
        where: { createdAt: { gte: start, lte: end } },
      });
      userTrend.push({
        name: format(start, "dd/MM", { locale: vi }),
        users,
      });
    }

    return {
      totalUsers,
      totalOrders,
      totalRevenue: Number(totalRevenue._sum.finalAmount || 0),
      recentOrders: await prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: true },
      }),
      revenueTrend,
      userTrend,
    };
  }

  async getAdmins() {
    return prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "desc" },
    });
  }

  async createAdmin(
    data: { name: string; email: string; password?: string },
    grantedByOwnerId: string
  ) {
    const admin = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: data.password,
          role: Role.ADMIN,
          status: "APPROVED",
          requiresPasswordChange: true,
          memberVerificationStatus: MemberVerificationStatus.ADMIN_GRANTED,
          isAdminGranted: true,
          adminGrantedAt: new Date(),
          adminGrantedById: grantedByOwnerId,
          roleBeforeAdmin: Role.CUSTOMER,
        },
      });

      await tx.adminGrantEvent.create({
        data: {
          userId: created.id,
          grantedByOwnerId,
          eventType: AdminGrantEventType.GRANT,
          reason: "owner_create_admin",
        },
      });

      return created;
    });

    console.log(`[Notification] Gửi email chào mừng tới Admin: ${data.email}`);
    return admin;
  }

  async updateAdminStatus(adminId: string, status: "APPROVED" | "SUSPENDED") {
    return prisma.user.update({
      where: { id: adminId },
      data: { status },
    });
  }
}
