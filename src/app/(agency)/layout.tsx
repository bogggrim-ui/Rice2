"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { 
  Package,
  ShoppingCart,
  LayoutDashboard,
  CheckSquare,
  User,
  LogOut,
  Store,
  Menu,
  X,
  ShieldAlert,
  Users
} from "lucide-react";
import { useState } from "react";

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  if (status === "loading") return null;
  if (!session) return null;

  return (
    <div className="agency-theme" style={{ position: "relative" }}>
      {/* Agency Top Navbar */}
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 'var(--z-sidebar)', 
        backgroundColor: "var(--portal-header-bg)", 
        backdropFilter: 'blur(16px)', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)' 
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
            <Link href="/agency/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'white' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'var(--portal-emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Store size={24} color="var(--portal-accent)" style={{ margin: 'auto' }} />
              </div>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 900, fontSize: '20px', letterSpacing: '-0.02em' }}>
                RICE<span style={{ color: "var(--portal-accent)" }}>AGENCY</span>
              </span>
            </Link>

            <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link href="/agency/dashboard" style={navItemStyle}>
                <LayoutDashboard size={16} /> <span>Tổng quan</span>
              </Link>
              <Link href="/agency/pos" style={navItemStyle}>
                <ShoppingCart size={16} /> <span>Điểm bán POS</span>
              </Link>
              <Link href="/agency/fulfillment" style={navItemStyle}>
                <CheckSquare size={16} /> <span>Đơn trực tuyến</span>
              </Link>
              <Link href="/agency/partners" style={navItemStyle}>
                <Users size={16} /> <span>Cộng tác viên</span>
              </Link>
              <Link href="/agency/inventory" style={navItemStyle}>
                <Package size={16} /> <span>Kho hàng</span>
              </Link>
              <Link href="/agency/support" style={navItemStyle}>
                <ShieldAlert size={16} /> <span>Hỗ trợ</span>
              </Link>
              <Link href="/agency/account" style={navItemStyle}>
                <User size={16} /> <span>Tài khoản</span>
              </Link>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
             <div className="desktop-user-info" style={{ textAlign: 'right' }}>
               <p style={{ fontSize: '14px', fontWeight: '800', color: 'white', margin: 0 }}>{session.user.name}</p>
               <p style={{ fontSize: '10px', color: 'var(--portal-accent)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '900', margin: 0 }}>Agency Partner</p>
             </div>
             <Link
               href="/logout"
               className="desktop-logout-link"
               style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 padding: '10px 16px',
                 borderRadius: '12px',
                 fontSize: '13px',
                 fontWeight: '800',
                 color: 'rgba(255,255,255,0.85)',
                 textDecoration: 'none',
                 border: '1px solid rgba(255,255,255,0.12)',
                 background: 'rgba(255,255,255,0.04)',
               }}
             >
               <LogOut size={18} />
               Đăng xuất
             </Link>
             
             <button 
               className="mobile-menu-btn"
               onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
               style={{ display: 'none', background: 'none', border: 'none', color: 'white', padding: '8px' }}
             >
               {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
             </button>

             <div className="desktop-user-avatar" style={{ width: '40px', height: '40px', borderRadius: '100px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <User size={18} />
             </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div style={{ 
          position: 'fixed', inset: 0, top: '80px', zIndex: 'var(--z-overlay)', 
          backgroundColor: 'var(--portal-canvas)', padding: '40px 24px',
          display: 'flex', flexDirection: 'column', gap: '16px'
        }}>
           <Link href="/agency/dashboard" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <LayoutDashboard size={20} /> <span>Tổng quan</span>
           </Link>
           <Link href="/agency/pos" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <ShoppingCart size={20} /> <span>Điểm bán POS</span>
           </Link>
           <Link href="/agency/fulfillment" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <CheckSquare size={20} /> <span>Đơn trực tuyến</span>
           </Link>
           <Link href="/agency/partners" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <Users size={20} /> <span>Cộng tác viên</span>
           </Link>
           <Link href="/agency/inventory" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <Package size={20} /> <span>Kho hàng</span>
           </Link>
           <Link href="/agency/support" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <ShieldAlert size={20} /> <span>Hỗ trợ</span>
           </Link>
           <Link href="/agency/account" onClick={() => setIsMobileMenuOpen(false)} style={mobileNavItemStyle}>
             <User size={20} /> <span>Tài khoản</span>
           </Link>
           
           <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.1)', margin: '20px 0' }} />
           
           <Link href="/logout" style={{ ...mobileNavItemStyle, color: 'var(--portal-danger)' }}>
             <LogOut size={20} /> <span>Đăng xuất</span>
           </Link>
        </div>
      )}

      {/* Main Area */}
      <main>
        {children}
      </main>

      <style jsx>{`
        @media (max-width: 1024px) {
          .desktop-nav, .desktop-user-info, .desktop-user-avatar, .desktop-logout-link { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </div>
  );
}

const navItemStyle: React.CSSProperties = {
  padding: '10px 20px',
  borderRadius: '12px',
  fontSize: '13px',
  fontWeight: 700,
  color: 'rgba(255, 255, 255, 0.6)',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  transition: 'all 0.2s'
};

const mobileNavItemStyle: React.CSSProperties = {
  padding: '20px',
  borderRadius: '16px',
  fontSize: '18px',
  fontWeight: 800,
  color: 'white',
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.05)'
};
