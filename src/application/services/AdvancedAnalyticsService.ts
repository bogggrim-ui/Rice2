import { prisma } from "@/infrastructure/database/client";

// ── Types ────────────────────────────────────────────
export interface AnalyticsFilter {
  userId?: string;
  userIds?: string[];
  role?: string;
  uplineId?: string;
  region?: string;
  categoryId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface KPISummary {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  avgOrderValue: number;
  totalCommissions: number;
  growthRate: number;
  conversionRate: number;
  inventoryValue: number;
}

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export interface CategoryMetric {
  categoryId: string;
  categoryName: string;
  icon: string;
  revenue: number;
  orderCount: number;
  quantity: number;
  percentage: number;
}

export interface ProductRanking {
  id: string;
  name: string;
  sku: string;
  category: string;
  revenue: number;
  quantity: number;
  orderCount: number;
}

export interface UserSegment {
  segment: string;
  count: number;
  totalRevenue: number;
  avgOrderValue: number;
  color: string;
}

export interface NetworkNode {
  userId: string;
  name: string;
  role: string;
  downlineCount: number;
  totalRevenue: number;
  commissionEarned: number;
}

// ── Service ──────────────────────────────────────────
export class AdvancedAnalyticsService {

  private buildUserFilter(filters: AnalyticsFilter) {
    const where: Record<string, unknown> = {};
    if (filters.userId) where.id = filters.userId;
    if (filters.userIds?.length) where.id = { in: filters.userIds };
    if (filters.role) where.role = filters.role;
    if (filters.uplineId) where.uplineId = filters.uplineId;
    if (filters.region) where.region = filters.region;
    return where;
  }

  private buildOrderFilter(filters: AnalyticsFilter) {
    const where: Record<string, unknown> = {
      status: { in: ["PAID", "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED"] },
    };
    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {
        ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
        ...(filters.dateTo ? { lte: filters.dateTo } : {}),
      };
    }
    const userFilter = this.buildUserFilter(filters);
    if (Object.keys(userFilter).length > 0) {
      where.user = userFilter;
    }
    return where;
  }

  // ── 1. KPI Summary ──────────────────────────────────
  async getKPISummary(filters: AnalyticsFilter): Promise<KPISummary> {
    const orderWhere = this.buildOrderFilter(filters);

    const [revenueAgg, orderCount, userCount, commissionAgg, inventoryAgg] =
      await Promise.all([
        prisma.order.aggregate({
          _sum: { finalAmount: true },
          _avg: { finalAmount: true },
          where: orderWhere,
        }),
        prisma.order.count({ where: orderWhere }),
        prisma.user.count({ where: this.buildUserFilter(filters) }),
        prisma.commission.aggregate({
          _sum: { amount: true },
          where: filters.userId ? { userId: filters.userId } : {},
        }),
        prisma.batch.aggregate({
          _sum: { quantity: true },
          where: { status: "AVAILABLE" },
        }),
      ]);

    // Growth: compare current period to previous
    const now = filters.dateTo || new Date();
    const from = filters.dateFrom || new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    const periodMs = now.getTime() - from.getTime();
    const prevFrom = new Date(from.getTime() - periodMs);
    const prevTo = from;

    const prevRevenue = await prisma.order.aggregate({
      _sum: { finalAmount: true },
      where: {
        ...orderWhere,
        createdAt: { gte: prevFrom, lte: prevTo },
      },
    });

    const currentRev = Number(revenueAgg._sum.finalAmount || 0);
    const prevRev = Number(prevRevenue._sum.finalAmount || 0);
    const growthRate = prevRev > 0 ? ((currentRev - prevRev) / prevRev) * 100 : 0;

    return {
      totalRevenue: currentRev,
      totalOrders: orderCount,
      totalUsers: userCount,
      avgOrderValue: Number(revenueAgg._avg.finalAmount || 0),
      totalCommissions: Number(commissionAgg._sum.amount || 0),
      growthRate: Math.round(growthRate * 10) / 10,
      conversionRate: userCount > 0 ? Math.round((orderCount / userCount) * 100 * 10) / 10 : 0,
      inventoryValue: Number(inventoryAgg._sum.quantity || 0),
    };
  }

  // ── 2. Revenue Time Series ──────────────────────────
  async getRevenueTimeSeries(
    filters: AnalyticsFilter,
    granularity: "day" | "week" | "month" = "day"
  ): Promise<TimeSeriesPoint[]> {
    const orderWhere = this.buildOrderFilter(filters);

    const orders = await prisma.order.findMany({
      where: orderWhere,
      select: { createdAt: true, finalAmount: true },
      orderBy: { createdAt: "asc" },
    });

    const buckets = new Map<string, number>();

    for (const order of orders) {
      const d = order.createdAt;
      let key: string;
      if (granularity === "day") {
        key = d.toISOString().slice(0, 10);
      } else if (granularity === "week") {
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else {
        key = d.toISOString().slice(0, 7);
      }
      buckets.set(key, (buckets.get(key) || 0) + Number(order.finalAmount));
    }

    return Array.from(buckets.entries()).map(([date, value]) => ({
      date,
      value,
    }));
  }

  // ── 3. Category Breakdown ───────────────────────────
  async getCategoryBreakdown(filters: AnalyticsFilter): Promise<CategoryMetric[]> {
    const orderWhere = this.buildOrderFilter(filters);

    const items = await prisma.orderItem.findMany({
      where: { order: orderWhere },
      include: {
        product: { include: { category: true } },
      },
    });

    const catMap = new Map<string, {
      categoryId: string;
      categoryName: string;
      icon: string;
      revenue: number;
      orderCount: number;
      quantity: number;
    }>();

    for (const item of items) {
      const catId = item.product.categoryId || "uncategorized";
      const catName = item.product.category?.name || "Chưa phân loại";
      const catIcon = item.product.category?.icon || "📦";
      const existing = catMap.get(catId) || {
        categoryId: catId,
        categoryName: catName,
        icon: catIcon,
        revenue: 0,
        orderCount: 0,
        quantity: 0,
      };
      existing.revenue += Number(item.totalPrice);
      existing.quantity += item.quantity;
      existing.orderCount += 1;
      catMap.set(catId, existing);
    }

    const results = Array.from(catMap.values());
    const totalRev = results.reduce((s: number, r: CategoryMetric) => s + r.revenue, 0);

    return results
      .map((r: CategoryMetric) => ({
        ...r,
        percentage: totalRev > 0 ? Math.round((r.revenue / totalRev) * 1000) / 10 : 0,
      }))
      .sort((a: CategoryMetric, b: CategoryMetric) => b.revenue - a.revenue);
  }

  // ── 4. Top Products ─────────────────────────────────
  async getTopProducts(filters: AnalyticsFilter, limit = 10): Promise<ProductRanking[]> {
    const orderWhere = this.buildOrderFilter(filters);

    const items = await prisma.orderItem.findMany({
      where: { order: orderWhere },
      include: { product: { include: { category: true } } },
    });

    const prodMap = new Map<string, ProductRanking>();
    const orderSet = new Map<string, Set<string>>();

    for (const item of items) {
      const existing = prodMap.get(item.productId) || {
        id: item.productId,
        name: item.product.name,
        sku: item.product.sku,
        category: item.product.category?.name || "N/A",
        revenue: 0,
        quantity: 0,
        orderCount: 0,
      };
      existing.revenue += Number(item.totalPrice);
      existing.quantity += item.quantity;
      prodMap.set(item.productId, existing);

      // Count unique orders
      if (!orderSet.has(item.productId)) orderSet.set(item.productId, new Set());
      orderSet.get(item.productId)!.add(item.orderId);
    }

    for (const [pid, orders] of orderSet) {
      const prod = prodMap.get(pid);
      if (prod) prod.orderCount = orders.size;
    }

    return Array.from(prodMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  // ── 5. User Segmentation (RFM-like) ────────────────
  async getUserSegmentation(filters: AnalyticsFilter): Promise<UserSegment[]> {
    const users = await prisma.user.findMany({
      where: this.buildUserFilter(filters),
      include: {
        orders: {
          where: {
            status: { in: ["PAID", "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED"] },
          },
          select: { finalAmount: true, createdAt: true },
        },
      },
    });

    const segments: Record<string, { count: number; revenue: number; orders: number }> = {
      "VIP (>5 đơn)": { count: 0, revenue: 0, orders: 0 },
      "Thường xuyên (3-5 đơn)": { count: 0, revenue: 0, orders: 0 },
      "Thỉnh thoảng (1-2 đơn)": { count: 0, revenue: 0, orders: 0 },
      "Chưa mua hàng": { count: 0, revenue: 0, orders: 0 },
    };

    const colors: Record<string, string> = {
      "VIP (>5 đơn)": "#10b981",
      "Thường xuyên (3-5 đơn)": "#3b82f6",
      "Thỉnh thoảng (1-2 đơn)": "#f59e0b",
      "Chưa mua hàng": "#94a3b8",
    };

    for (const user of users) {
      const orderCount = user.orders.length;
      const revenue = user.orders.reduce((s, o) => s + Number(o.finalAmount), 0);
      let segment: string;

      if (orderCount > 5) segment = "VIP (>5 đơn)";
      else if (orderCount >= 3) segment = "Thường xuyên (3-5 đơn)";
      else if (orderCount >= 1) segment = "Thỉnh thoảng (1-2 đơn)";
      else segment = "Chưa mua hàng";

      segments[segment].count += 1;
      segments[segment].revenue += revenue;
      segments[segment].orders += orderCount;
    }

    return Object.entries(segments).map(([segment, data]) => ({
      segment,
      count: data.count,
      totalRevenue: data.revenue,
      avgOrderValue: data.orders > 0 ? Math.round(data.revenue / data.orders) : 0,
      color: colors[segment],
    }));
  }

  // ── 6. Network Performance ──────────────────────────
  async getNetworkPerformance(uplineId?: string): Promise<NetworkNode[]> {
    const where: Record<string, unknown> = {
      role: { in: ["AGENCY", "PARTNER"] },
    };
    if (uplineId) where.uplineId = uplineId;

    const users = await prisma.user.findMany({
      where,
      include: {
        _count: { select: { downlines: true } },
        commissions: {
          where: { status: "COMPLETED" },
          select: { amount: true },
        },
        orders: {
          where: { status: { in: ["PAID", "COMPLETED"] } },
          select: { finalAmount: true },
        },
      },
      take: 20,
      orderBy: { createdAt: "desc" },
    });

    return users.map((u) => ({
      userId: u.id,
      name: u.name || "N/A",
      role: u.role,
      downlineCount: u._count.downlines,
      totalRevenue: u.orders.reduce((s, o) => s + Number(o.finalAmount), 0),
      commissionEarned: u.commissions.reduce((s, c) => s + Number(c.amount), 0),
    }));
  }

  // ── 7. Inventory Forecast Data ──────────────────────
  async getInventoryForecast(): Promise<{
    productId: string;
    productName: string;
    currentStock: number;
    dailyConsumption: number;
    daysUntilEmpty: number;
    status: "critical" | "warning" | "ok";
  }[]> {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        batches: {
          where: { status: "AVAILABLE" },
          select: { quantity: true },
        },
        orderItems: {
          where: {
            order: {
              status: { in: ["PAID", "PROCESSING", "SHIPPING", "COMPLETED"] },
              createdAt: { gte: new Date(Date.now() - 30 * 24 * 3600 * 1000) },
            },
          },
          select: { quantity: true },
        },
      },
    });

    return products.map((p) => {
      const currentStock = p.batches.reduce((s, b) => s + b.quantity, 0);
      const totalSold30d = p.orderItems.reduce((s, i) => s + i.quantity, 0);
      const dailyConsumption = totalSold30d / 30;
      const daysUntilEmpty = dailyConsumption > 0 ? Math.round(currentStock / dailyConsumption) : 999;

      return {
        productId: p.id,
        productName: p.name,
        currentStock,
        dailyConsumption: Math.round(dailyConsumption * 10) / 10,
        daysUntilEmpty,
        status: daysUntilEmpty < 7 ? "critical" as const : daysUntilEmpty < 21 ? "warning" as const : "ok" as const,
      };
    }).sort((a, b) => a.daysUntilEmpty - b.daysUntilEmpty);
  }

  // ── 8. Prepare ML Training Data ─────────────────────
  // Returns time series data suitable for TensorFlow.js training
  async getMLTrainingData(productId?: string): Promise<{
    dates: string[];
    revenues: number[];
    quantities: number[];
  }> {
    const where: Record<string, unknown> = {
      status: { in: ["PAID", "PROCESSING", "SHIPPING", "COMPLETED"] },
    };

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: productId
          ? { where: { productId }, select: { quantity: true, totalPrice: true } }
          : { select: { quantity: true, totalPrice: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    const daily = new Map<string, { revenue: number; quantity: number }>();

    for (const o of orders) {
      const key = o.createdAt.toISOString().slice(0, 10);
      const existing = daily.get(key) || { revenue: 0, quantity: 0 };
      for (const item of o.items) {
        existing.revenue += Number(item.totalPrice);
        existing.quantity += item.quantity;
      }
      daily.set(key, existing);
    }

    const sorted = Array.from(daily.entries()).sort(([a], [b]) => a.localeCompare(b));

    return {
      dates: sorted.map(([d]) => d),
      revenues: sorted.map(([, v]) => v.revenue),
      quantities: sorted.map(([, v]) => v.quantity),
    };
  }

  // ── 9. User list for filter dropdown ────────────────
  async getUsersForFilter(): Promise<{ id: string; name: string | null; role: string; region: string | null }[]> {
    return prisma.user.findMany({
      select: { id: true, name: true, role: true, region: true },
      orderBy: { name: "asc" },
    });
  }

  // ── 10. Get distinct regions ────────────────────────
  async getDistinctRegions(): Promise<string[]> {
    const results = await prisma.user.findMany({
      where: { region: { not: null } },
      select: { region: true },
      distinct: ["region"],
    });
    return results.map((r) => r.region!).filter(Boolean);
  }
}
