"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  BarChart3, 
  Users, 
  LogOut,
  ShieldCheck,
  LayoutDashboard
} from "lucide-react";

export function OwnerSidebar() {
  const pathname = usePathname();
  
  const navItems = [
    { label: "Tổng Quan Hệ Thống", href: "/owner/analytics", icon: <BarChart3 size={18} /> },
    { label: "Quản Lý Quản Trị Viên", href: "/owner/admins", icon: <ShieldCheck size={18} /> },
  ];

  return (
    <aside className="admin-sidebar owner-sidebar">
      <div style={{ marginBottom: '48px' }}>
        <div className="flex-row">
          <div style={{ 
            width: '40px', height: '40px', background: '#1e293b', borderRadius: '10px', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '900', fontSize: '20px'
          }}>O</div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>AgriSystem</h2>
            <p style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Chủ Sở Hữu</p>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href);
          return (
            <Link 
              key={item.href}
              href={item.href} 
              className={`nav-item ${isActive ? "active" : ""}`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '32px' }}>
        <Link href="/logout" className="nav-item" style={{ color: '#94a3b8' }}>
          <LogOut size={18} />
          Đăng Xuất
        </Link>
      </div>
    </aside>
  );
}
