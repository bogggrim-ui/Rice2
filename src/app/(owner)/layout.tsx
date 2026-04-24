import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import "../owner.css";
import "../analytics.css";
import { 
  Search,
  Bell,
  HelpCircle,
  User,
  Settings
} from "lucide-react";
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
    <div className="admin-layout owner-theme">
      {/* Sidebar */}
      <OwnerSidebar />

      {/* Main Area */}
      <main className="admin-main">
        {/* Header Area */}
        <div className="justify-between" style={{ marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '24px' }}>
           <div className="search-container">
              <Search size={18} color="#94a3b8" />
              <input type="text" placeholder="Tìm kiếm hệ thống..." className="search-input" />
           </div>
           
           <div className="flex-row" style={{ gap: '16px' }}>
              <div style={{ padding: '8px 16px', background: '#f8fafc', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#64748b', border: '1px solid #e2e8f0' }}>
                Hệ Thống: Hoạt Động
              </div>
              <Link href="/account" style={{ marginLeft: '8px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', background: '#1e293b', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  color: 'white', transition: 'all 0.2s'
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
