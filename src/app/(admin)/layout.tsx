import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  Search,
  Bell,
  HelpCircle,
  User,
  Settings
} from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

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
    <div className="admin-layout">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Area */}
      <main className="admin-main">
        {/* Header Area */}
        <div className="justify-between" style={{ marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '24px' }}>
           <div className="search-container">
              <Search size={18} color="#94a3b8" />
              <input type="text" placeholder="Tìm kiếm đối tác, đơn hàng, báo cáo..." className="search-input" />
           </div>
           
           <div className="flex-row" style={{ gap: '16px' }}>
              <Link href="/admin/notifications" className="header-icon-btn">
                <Bell size={20} />
              </Link>
              <Link href="/admin/settings" className="header-icon-btn">
                <Settings size={20} />
              </Link>
              <Link href="/admin/support" className="header-icon-btn">
                <HelpCircle size={20} />
              </Link>
              <Link href="/account" style={{ marginLeft: '8px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', background: '#f1f5f9', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  color: '#64748b', transition: 'all 0.2s', border: '1px solid #e2e8f0'
                }} className="profile-btn">
                  <User size={20} />
                </div>
              </Link>
           </div>
        </div>

        <div style={{ position: 'relative' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
