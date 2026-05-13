"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Home, 
  ClipboardList, 
  Users, 
  CircleDollarSign, 
  ShieldAlert, 
  Settings,
  LogOut,
  FileText,
  BarChart3,
  User
} from "lucide-react";

export function AdminSidebar() {
  const pathname = usePathname();
  
  const navItems = [
    { label: "Bảng Điều Khiển", href: "/admin/dashboard", icon: <LayoutDashboard size={18} /> },
    { label: "Duyệt Thành Viên", href: "/admin/users/approvals", icon: <ClipboardList size={18} /> },
    { label: "Danh Mục Sản Phẩm", href: "/admin/products", icon: <Package size={18} /> },
    { label: "Quản Lý Kho Hàng", href: "/admin/inventory", icon: <Home size={18} /> },
    { label: "Quản Lý Đơn Hàng", href: "/admin/orders", icon: <ClipboardList size={18} /> },
    { label: "Báo Cáo & Phân Tích", href: "/admin/analytics", icon: <BarChart3 size={18} /> },
    { label: "Đại Lý & CTV", href: "/admin/agencies", icon: <Users size={18} /> },
    { label: "Tài Chính & Thuế", href: "/admin/commissions", icon: <CircleDollarSign size={18} /> },
    { label: "Cài Đặt Chính Sách", href: "/admin/settings", icon: <Settings size={18} /> },
    { label: "Tài Khoản", href: "/admin/account", icon: <User size={18} /> },
  ];

  return (
    <aside className="admin-sidebar-panel">
      <div style={{ marginBottom: '48px' }}>
        <div className="flex-row">
          <div style={{ 
            width: '40px', height: '40px', background: '#14532d', borderRadius: '10px', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '900', fontSize: '20px'
          }}>A</div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>AgriSystem</h2>
            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Hệ Thống Quản Trị</p>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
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
        <button className="btn-primary" style={{ width: '100%', marginBottom: '16px' }}>
          <FileText size={18} />
          Báo Cáo Thu Hoạch
        </button>
        
        <Link href="/logout" className="nav-item" style={{ color: '#94a3b8' }}>
          <LogOut size={18} />
          Đăng Xuất
        </Link>
      </div>
    </aside>
  );
}
