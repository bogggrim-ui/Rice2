import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { DashboardLayoutShell } from "@/components/layout/DashboardLayoutShell";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <DashboardLayoutShell 
      SidebarComponent={AdminSidebar}
      brandName="AGRISYSTEM"
      searchPlaceholder="Tìm kiếm đối tác, đơn hàng, báo cáo..."
      profileHref="/admin/account"
    >
      {children}
    </DashboardLayoutShell>
  );
}
