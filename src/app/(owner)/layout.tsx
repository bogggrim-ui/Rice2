import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import "../owner.css";

/** Session + owner actions use `headers()`; avoid static prerender errors at build time. */
export const dynamic = "force-dynamic";
import "../analytics.css";
import { DashboardLayoutShell } from "@/components/layout/DashboardLayoutShell";
import { OwnerSidebar } from "@/components/owner/OwnerSidebar";

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "OWNER") {
    redirect("/login");
  }

  return (
    <DashboardLayoutShell 
      SidebarComponent={OwnerSidebar}
      themeClass="owner-theme"
      brandName="AGRISYSTEM"
      searchPlaceholder="Tìm kiếm hệ thống..."
    >
      {children}
    </DashboardLayoutShell>
  );
}
