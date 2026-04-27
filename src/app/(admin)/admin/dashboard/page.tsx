import { AnalyticsService } from "@/application/use-cases/AnalyticsService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/admin/DashboardClient";
import { getUnassignedPendingUsers } from "@/app/actions/admin";

const analyticsService = new AnalyticsService();

export default async function AdminDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const [stats, pendingUsers] = await Promise.all([
    analyticsService.getGlobalStats(),
    getUnassignedPendingUsers()
  ]);

  return (
    <DashboardClient 
      initialPendingUsers={pendingUsers} 
      stats={stats} 
    />
  );
}



