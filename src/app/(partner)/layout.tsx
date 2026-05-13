import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  Users,
  LayoutDashboard,
  Award,
  Wallet,
  User,
  LogOut,
  Sparkles,
  ShieldAlert
} from "lucide-react";

export default async function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "PARTNER" && session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="partner-theme" style={{ position: "relative" }}>
      {/* Partner Top Navbar */}
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 'var(--z-sticky)', 
        backgroundColor: "var(--portal-header-bg)", 
        backdropFilter: 'blur(16px)', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)' 
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 40px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
            <Link href="/partner/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'white' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'var(--portal-accent-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={24} color="var(--portal-accent)" style={{ margin: 'auto' }} />
              </div>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 900, fontSize: '20px', letterSpacing: '-0.02em' }}>
                AGRI<span style={{ color: "var(--portal-accent)" }}>PARTNER</span>
              </span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link href="/partner/dashboard" style={navItemStyle}>
                <LayoutDashboard size={16} /> <span>Tổng quan</span>
              </Link>
              <Link href="/partner/network" style={navItemStyle}>
                <Users size={16} /> <span>Đội ngũ</span>
              </Link>
              <Link href="/partner/rewards" style={navItemStyle}>
                <Award size={16} /> <span>Phần thưởng</span>
              </Link>
              <Link href="/partner/wallet" style={navItemStyle}>
                <Wallet size={16} /> <span>Ví tiền</span>
              </Link>
              <Link href="/partner/support" style={navItemStyle}>
                <ShieldAlert size={16} /> <span>Hỗ trợ</span>
              </Link>
              <Link href="/partner/account" style={navItemStyle}>
                <User size={16} /> <span>Tài khoản</span>
              </Link>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
             <div style={{ textAlign: 'right' }}>
               <p style={{ fontSize: '14px', fontWeight: '800', color: 'white', margin: 0 }}>{session.user.name}</p>
               <p style={{ fontSize: '10px', color: 'var(--portal-accent)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '900', margin: 0 }}>Silver Partner</p>
             </div>
             <div style={{ width: '40px', height: '40px', borderRadius: '100px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <User size={18} />
             </div>
             <Link href="/logout" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: '800', color: 'rgba(255,255,255,0.9)', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)' }}>
               <LogOut size={18} />
               Đăng xuất
             </Link>
          </div>
        </div>
      </header>

      {/* Main Area */}
      <main>
        {children}
      </main>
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
