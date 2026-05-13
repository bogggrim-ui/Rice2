"use client";

import { useState } from "react";
import { Menu, X, Search, User, LogOut } from "lucide-react";
import Link from "next/link";

interface DashboardLayoutShellProps {
  children: React.ReactNode;
  SidebarComponent: React.ComponentType;
  brandName?: string;
  themeClass?: string;
  searchPlaceholder?: string;
  profileHref?: string;
}

export function DashboardLayoutShell({ 
  children, 
  SidebarComponent,
  brandName = "AGRISYSTEM",
  themeClass = "",
  searchPlaceholder = "Tìm kiếm...",
  profileHref = "/account"
}: DashboardLayoutShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className={`admin-layout ${themeClass}`}>
      {/* Mobile Topbar */}
      <header className="mobile-topbar">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          style={{ background: 'none', border: 'none', color: 'inherit', padding: '8px' }}
        >
          <Menu size={24} />
        </button>
        
        <div style={{ fontSize: '14px', fontWeight: '900' }}>
          {brandName.includes("AGRI") ? (
            <>AGRI<span style={{ color: '#fbbf24' }}>SYSTEM</span></>
          ) : brandName}
        </div>

        <div className="flex-row" style={{ gap: "12px", alignItems: "center" }}>
          <Link
            href="/logout"
            title="Đăng xuất"
            aria-label="Đăng xuất"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              border: "1px solid var(--color-border, #e2e8f0)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#64748b",
            }}
          >
            <LogOut size={16} />
          </Link>
          <Link href={profileHref}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "#1e293b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <User size={16} />
            </div>
          </Link>
        </div>
      </header>

      {/* Sidebar with Mobile State */}
      <div className={`admin-sidebar ${isSidebarOpen ? "mobile-open" : ""}`}>
        <div className="mobile-close-btn" style={{ display: 'none', justifyContent: 'flex-end', marginBottom: '20px' }}>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            style={{ background: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '12px', color: '#0f172a' }}
          >
            <X size={20} />
          </button>
        </div>
        
        <SidebarComponent />
      </div>

      {/* Backdrop for Mobile */}
      {isSidebarOpen && (
        <div 
          className="mobile-backdrop"
          onClick={() => setIsSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)',
            backdropFilter: 'blur(4px)', zIndex: 'var(--z-overlay)'
          }}
        />
      )}

      {/* Main Area */}
      <main className="admin-main">
        {/* Desktop Header Area (Hidden on Mobile) */}
        <div className="justify-between desktop-header" style={{ marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '24px' }}>
           <div className="search-container">
              <Search size={18} color="#94a3b8" />
              <input type="text" placeholder={searchPlaceholder} className="search-input" />
           </div>
           
           <div className="flex-row" style={{ gap: '16px', alignItems: 'center' }}>
              <div style={{ padding: '8px 16px', background: '#f8fafc', borderRadius: '20px', fontSize: '13px', fontWeight: '600', color: '#64748b', border: '1px solid #e2e8f0' }}>
                Hệ Thống: Hoạt Động
              </div>
              <Link
                href="/logout"
                className="flex-row"
                style={{
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#64748b",
                  textDecoration: "none",
                }}
              >
                <LogOut size={18} />
                Đăng xuất
              </Link>
              <Link href={profileHref} style={{ marginLeft: '4px' }}>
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

        <div
          className="stack-context"
          style={{
            minWidth: 0,
            width: "100%",
          }}
        >
          {children}
        </div>
      </main>

      <style jsx global>{`
        @media (max-width: 1024px) {
          .mobile-close-btn { display: flex !important; }
          .desktop-header { display: none !important; }
          .admin-sidebar { padding-top: 24px !important; }
        }
      `}</style>
    </div>
  );
}
