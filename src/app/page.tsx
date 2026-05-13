import { auth } from "@/infrastructure/auth/auth";
import Link from "next/link";
import {
  ArrowRight,
  Globe,
  Leaf,
  Shield,
  Zap,
  BarChart3,
  Users,
} from "lucide-react";
import "./landing.css";

type LandingActions = {
  /** ADMIN / AGENCY / PARTNER — hiện «Vào hệ thống» trên nav và CTA bảng điều khiển */
  showStaffNav: boolean;
  staffPortalHref: string | null;
  /** Đã đăng nhập (kể cả OWNER) — CTA tài khoản / khám phá; không bao giờ /owner trên landing */
  showAccountCta: boolean;
};

type AuthLike = { user?: { role?: string | null } | null } | null;

function getLandingActions(session: AuthLike): LandingActions {
  if (!session?.user) {
    return { showStaffNav: false, staffPortalHref: null, showAccountCta: false };
  }
  const role = session.user.role as string;
  if (role === "ADMIN" || role === "AGENCY" || role === "PARTNER") {
    const staffPortalHref =
      role === "ADMIN"
        ? "/admin/dashboard"
        : role === "AGENCY"
          ? "/agency/dashboard"
          : "/partner/dashboard";
    return {
      showStaffNav: true,
      staffPortalHref,
      showAccountCta: true,
    };
  }
  return { showStaffNav: false, staffPortalHref: null, showAccountCta: true };
}

export default async function Home() {
  const session = await auth();
  const { showStaffNav, staffPortalHref, showAccountCta } = getLandingActions(session);

  return (
    <div className="landing-split-container">
      {/* Sidebar Section */}
      <aside className="landing-sidebar">
        <div className="sidebar-glow" />

        <div className="sidebar-content animate-reveal">
          <div className="brand-tag">Premium Agronomy Platform</div>
          <h1 className="sidebar-title">
            Hệ sinh thái<br />
            <span style={{ color: "#fbbf24" }}>Nông nghiệp</span><br />
            Số bền vững.
          </h1>
          <p className="sidebar-lead">
            Nền tảng quản lý chuỗi cung ứng nông sản hàng đầu Việt Nam, kết nối nông trại, đại lý và người tiêu dùng
            thông qua dữ liệu thực.
          </p>
        </div>

        <div className="sidebar-stats animate-reveal delay-1">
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

        <div className="sidebar-trust animate-reveal delay-2" style={{ marginTop: "64px" }}>
          <p
            style={{
              fontSize: "11px",
              color: "rgba(255,255,255,0.4)",
              fontWeight: "800",
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              marginBottom: "24px",
            }}
          >
            Đối tác chiến lược & Tin cậy
          </p>
          <div style={{ display: "flex", gap: "40px", opacity: 0.6, flexWrap: "wrap" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px", color: "white", fontSize: "14px", fontWeight: "700" }}
            >
              <Shield size={18} color="#fbbf24" /> Oryza Trust
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px", color: "white", fontSize: "14px", fontWeight: "700" }}
            >
              <Zap size={18} color="#fbbf24" /> Agri-Fast
            </div>
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px", color: "white", fontSize: "14px", fontWeight: "700" }}
            >
              <Leaf size={18} color="#fbbf24" /> Eco-Farm
            </div>
          </div>
        </div>
      </aside>

      {/* Main Section */}
      <main className="landing-main">
        <div className="landing-main-header animate-reveal">
          <nav className="nav-top">
            <Link href="/products" className="nav-link">
              Sản phẩm
            </Link>
            <Link href="/marketplace" className="nav-link">
              Marketplace
            </Link>
            <Link href="/stories" className="nav-link">
              Câu chuyện
            </Link>
            <Link href="/about" className="nav-link">
              Về chúng tôi
            </Link>
            <Link href="/register" className="nav-link" style={{ color: "#059669" }}>
              Trở thành đối tác
            </Link>
            {showStaffNav && staffPortalHref && (
              <Link href={staffPortalHref} className="nav-link" style={{ color: "#0f766e", fontWeight: 800 }}>
                Vào hệ thống
              </Link>
            )}
          </nav>
        </div>

        <div className="main-content">
          <div className="animate-reveal delay-1">
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                backgroundColor: "#ecfdf5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "40px",
                boxShadow: "0 10px 20px rgba(5, 150, 105, 0.1)",
              }}
            >
              <Leaf size={32} color="#059669" />
            </div>

            <h2 className="main-heading">
              Quản lý vận hành,
              <br />
              Tăng trưởng bền vững.
            </h2>

            <p className="main-desc">
              AgriSystem cung cấp bộ công cụ toàn diện từ quản lý kho, POS, đến đối soát công nợ tự động. Giúp các đại lý và
              đối tác tập trung vào việc kinh doanh, chúng tôi lo phần công nghệ.
            </p>

            <div className="action-btns">
              {showStaffNav && staffPortalHref ? (
                <>
                  <Link href={staffPortalHref} className="btn-primary">
                    Vào bảng điều khiển
                    <ArrowRight size={20} />
                  </Link>
                  <Link href="/account" className="btn-secondary">
                    Tài khoản
                  </Link>
                </>
              ) : showAccountCta ? (
                <>
                  <Link href="/account" className="btn-primary">
                    Tài khoản
                    <ArrowRight size={20} />
                  </Link>
                  <Link href="/products" className="btn-secondary">
                    Khám phá sản phẩm
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-primary">
                    Đăng nhập ngay
                    <ArrowRight size={20} />
                  </Link>
                  <Link href="/register" className="btn-secondary">
                    Tạo tài khoản
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Bento Grid Features */}
          <div className="bento-grid animate-reveal delay-2">
            <div className="bento-item large">
              <div className="bento-icon" style={{ backgroundColor: "#064e3b" }}>
                <BarChart3 size={24} color="white" />
              </div>
              <div>
                <h5>Phân tích Thông minh</h5>
                <p>Theo dõi tăng trưởng, dự báo sản lượng và tối ưu hóa lợi nhuận dựa trên dữ liệu thời gian thực.</p>
              </div>
            </div>

            <div className="bento-item">
              <div className="bento-icon" style={{ backgroundColor: "#fff7ed" }}>
                <Zap size={24} color="#fbbf24" />
              </div>
              <div>
                <h5>Vận hành 24/7</h5>
                <p>Hệ thống Cloud mạnh mẽ luôn sẵn sàng.</p>
              </div>
            </div>

            <div className="bento-item">
              <div className="bento-icon" style={{ backgroundColor: "#f0fdf4" }}>
                <Shield size={24} color="#059669" />
              </div>
              <div>
                <h5>Bảo mật</h5>
                <p>Minh bạch hóa mọi giao dịch.</p>
              </div>
            </div>

            <div className="bento-item">
              <div className="bento-icon" style={{ backgroundColor: "#eff6ff" }}>
                <Globe size={24} color="#3b82f6" />
              </div>
              <div>
                <h5>Mở rộng quy mô</h5>
                <p>Kết nối không giới hạn các điểm bán và vùng nguyên liệu.</p>
              </div>
            </div>

            <div className="bento-item">
              <div className="bento-icon" style={{ backgroundColor: "#fef3c7" }}>
                <Users size={24} color="#d97706" />
              </div>
              <div>
                <h5>Hỗ trợ Đối tác</h5>
                <p>Đào tạo và đồng hành với mạng lưới đại lý toàn quốc.</p>
              </div>
            </div>
          </div>
        </div>

        <footer
          style={{ marginTop: "auto", paddingTop: "80px", fontSize: "13px", color: "#9ca3af" }}
          className="animate-reveal delay-3"
        >
          <div style={{ display: "flex", gap: "32px" }}>
            <span>© 2026 AgriSystem ERP — Premium Agronomy Platform</span>
            <Link href="/terms" style={{ color: "inherit", textDecoration: "none" }}>
              Điều khoản
            </Link>
            <Link href="/privacy" style={{ color: "inherit", textDecoration: "none" }}>
              Bảo mật
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
