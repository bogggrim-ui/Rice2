import { registry } from "@/application/registry";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/admin/DashboardClient";
import { getUnassignedPendingUsers } from "@/app/actions/admin";

const analyticsService = registry.analyticsService;

const emptyStats = {
  revenue: 0,
  commissions: 0,
  users: 0,
  orders: 0,
};

export default async function AdminDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const settled = await Promise.allSettled([
    analyticsService.getGlobalStats(),
    getUnassignedPendingUsers(),
  ]);

  if (settled.some((r) => r.status === "rejected")) {
    for (const r of settled) {
      if (r.status === "rejected") console.error("[AdminDashboardPage]", r.reason);
    }
  }

  const stats = settled[0].status === "fulfilled" ? settled[0].value : emptyStats;
  const pendingUsers = settled[1].status === "fulfilled" ? settled[1].value : [];

  return (
    <DashboardClient 
      initialPendingUsers={pendingUsers} 
      stats={stats}
      dataLoadFailed={settled.some((r) => r.status === "rejected")}
    />
  );
}



