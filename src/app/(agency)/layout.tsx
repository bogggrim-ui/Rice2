import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { 
  Package,
  ShoppingCart,
  LayoutDashboard,
  CheckSquare,
  User,
  LogOut,
  Store
} from "lucide-react";

export default async function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  
  if (session?.user?.role !== "AGENCY" && session?.user?.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020a05', color: 'white', position: 'relative' }}>
      {/* Agency Top Navbar */}
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 100, 
        backgroundColor: 'rgba(2, 10, 5, 0.8)', 
        backdropFilter: 'blur(16px)', 
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)' 
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 40px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
            <Link href="/agency/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'white' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#064e3b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Store size={24} color="#fbbf24" style={{ margin: 'auto' }} />
              </div>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 900, fontSize: '20px', letterSpacing: '-0.02em' }}>
                RICE<span style={{ color: '#fbbf24' }}>AGENCY</span>
              </span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link href="/agency/dashboard" style={navItemStyle}>
                <LayoutDashboard size={16} /> <span>Tổng quan</span>
              </Link>
              <Link href="/agency/pos" style={navItemStyle}>
                <ShoppingCart size={16} /> <span>Điểm bán POS</span>
              </Link>
              <Link href="/agency/fulfillment" style={navItemStyle}>
                <CheckSquare size={16} /> <span>Đơn trực tuyến</span>
              </Link>
              <Link href="/agency/inventory" style={navItemStyle}>
                <Package size={16} /> <span>Kho hàng</span>
              </Link>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
             <div style={{ textAlign: 'right' }}>
               <p style={{ fontSize: '14px', fontWeight: '800', color: 'white', margin: 0 }}>{session.user.name}</p>
               <p style={{ fontSize: '10px', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: '900', margin: 0 }}>Agency Partner</p>
             </div>
             <div style={{ width: '40px', height: '40px', borderRadius: '100px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <User size={18} />
             </div>
             <Link href="/api/auth/signout" style={{ width: '40px', height: '40px', borderRadius: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)', transition: 'all 0.2s' }}>
               <LogOut size={18} />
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
