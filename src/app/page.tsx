import { auth } from "@/infrastructure/auth/auth";


import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  ArrowRight, 
  ChevronRight, 
  Globe, 
  Leaf, 
  Shield, 
  Zap,
  LayoutDashboard
} from "lucide-react";
import "./landing.css";

export default async function Home() {
  const session = await auth();

  if (session) {
    const role = session.user?.role;
    if (role === "ADMIN") redirect("/admin/dashboard");
    if (role === "AGENCY") redirect("/agency/dashboard");
    if (role === "PARTNER") redirect("/partner/dashboard");
    if (role === "OWNER") redirect("/owner/analytics");
  }

  return (
    <div className="landing-split-container">
      {/* Sidebar Section */}
      <aside className="landing-sidebar">
        <div className="sidebar-glow" />
        
        <div className="sidebar-content">
          <div className="brand-tag">Premium Agronomy Platform</div>
          <h1 className="sidebar-title">
            Hệ sinh thái<br />
            <span style={{ color: '#fbbf24' }}>Nông nghiệp</span><br />
            Số bền vững.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '18px', lineHeight: '1.6', maxWidth: '400px' }}>
            Nền tảng quản lý chuỗi cung ứng nông sản hàng đầu Việt Nam, 
            kết nối nông trại, đại lý và người tiêu dùng thông qua dữ liệu thực.
          </p>
        </div>

        <div className="sidebar-stats">
          <div className="sidebar-stat-item">
            <h4>1000+</h4>
            <p>Nông dân</p>
          </div>
          <div className="sidebar-stat-item">
            <h4>50+</h4>
            <p>Đại lý</p>
          </div>
          <div className="sidebar-stat-item">
            <h4>63</h4>
            <p>Tỉnh thành</p>
          </div>
        </div>
      </aside>

      {/* Main Section */}
      <main className="landing-main">
        <nav className="nav-top">
          <Link href="/products" className="nav-link">Sản phẩm</Link>
          <Link href="/marketplace" className="nav-link">Marketplace</Link>
          <Link href="/stories" className="nav-link">Câu chuyện</Link>
          <Link href="/about" className="nav-link">Về chúng tôi</Link>
          <Link href="/register" className="nav-link" style={{ color: '#059669' }}>Trở thành đối tác</Link>
        </nav>

        <div className="main-content">
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' }}>
            <Leaf size={24} color="#059669" />
          </div>
          
          <h2 className="main-heading">
            Quản lý vận hành,<br />
            Tăng trưởng bền vững.
          </h2>
          
          <p className="main-desc">
            AgriSystem cung cấp bộ công cụ toàn diện từ quản lý kho, POS, đến đối soát công nợ tự động. 
            Giúp các đại lý và đối tác tập trung vào việc kinh doanh, chúng tôi lo phần công nghệ.
          </p>

          <div className="action-btns">
            <Link href="/login" className="btn-primary">
              Đăng nhập ngay
              <ArrowRight size={20} />
            </Link>
            <Link href="/register" className="btn-secondary">
              Tạo tài khoản
            </Link>
          </div>

          <div className="features-preview">
            <div className="feature-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <Zap size={18} color="#fbbf24" />
                <h5>Vận hành 24/7</h5>
              </div>
              <p>Hệ thống Cloud mạnh mẽ đảm bảo dữ liệu luôn sẵn sàng mọi lúc, mọi nơi.</p>
            </div>
            <div className="feature-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <Shield size={18} color="#059669" />
                <h5>Bảo mật tuyệt đối</h5>
              </div>
              <p>Minh bạch hóa mọi giao dịch thông qua cơ chế xác thực và phân quyền đa lớp.</p>
            </div>
          </div>
        </div>

        <footer style={{ marginTop: 'auto', paddingTop: '80px', fontSize: '12px', color: '#9ca3af' }}>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span>© 2026 AgriSystem ERP</span>
            <Link href="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>Điều khoản</Link>
            <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Bảo mật</Link>
          </div>
        </footer>
      </main>
    </div>
  );
}


