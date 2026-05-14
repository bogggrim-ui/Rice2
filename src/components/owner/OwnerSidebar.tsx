"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  BarChart3, 
  Users, 
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  Store,
} from "lucide-react";

export function OwnerSidebar() {
  const pathname = usePathname();
  
  const navItems = [
    { label: "Tổng Quan Hệ Thống", href: "/owner/analytics", icon: <BarChart3 size={18} /> },
    { label: "Xác minh thành viên", href: "/owner/verifications", icon: <Users size={18} /> },
    { label: "Quản Lý Quản Trị Viên", href: "/owner/admins", icon: <ShieldCheck size={18} /> },
    { label: "Đại lý & mật khẩu", href: "/owner/agencies", icon: <Store size={18} /> },
  ];

  return (
    <aside className="admin-sidebar-panel owner-sidebar">
      {/* Brand Logo Section */}
      <div className="brand-logo-shell">
        <Link href="/" className="brand-link" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
          <div className="brand-logo-wrapper" style={{ 
            width: '40px', height: '40px', background: '#0f172a', borderRadius: '12px', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24'
          }}>
            <LayoutDashboard size={22} />
          </div>
          <div className="brand-text-group">
            <span className="brand-name" style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px' }}>
              AGRI<span style={{ color: '#fbbf24' }}>SYSTEM</span>
            </span>
            <span className="brand-tagline" style={{ display: 'block', fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              OWNER PANEL
            </span>
          </div>
        </Link>
      </div>

      <nav className="nav-list">
        <p className="nav-group-label">Hệ thống</p>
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

      {/* Footer Actions */}
      <div className="logout-section" style={{ marginTop: 'auto' }}>
        <div style={{ 
          padding: '16px', background: 'rgba(251, 191, 36, 0.05)', borderRadius: '16px', 
          marginBottom: '16px', border: '1px solid rgba(251, 191, 36, 0.1)' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{ width: '6px', height: '6px', background: '#22c55e', borderRadius: '50%' }} />
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#065f46' }}>Hệ thống ổn định</span>
          </div>
          <p style={{ fontSize: '10px', color: '#64748b' }}>Phiên bản v2.0.4 - Premium</p>
        </div>
        
        <Link href="/logout" className="nav-item logout-btn">
          <LogOut size={18} />
          Đăng Xuất
        </Link>
      </div>
    </aside>
  );
}
