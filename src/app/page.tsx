import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/infrastructure/database/client";
import Link from "next/link";
import { Sprout, ArrowRight, Truck, ShieldCheck, BarChart3, ChevronRight } from "lucide-react";
import "./landing.css";
import "./marketplace.css";

export default async function Home() {
  const session = await auth();

  // Authenticated users go to their dashboard
  if (session) {
    const role = session.user?.role;
    if (role === "ADMIN") redirect("/admin/dashboard");
    if (role === "AGENCY") redirect("/agency/dashboard");
    if (role === "PARTNER") redirect("/partner/dashboard");
  }

  // Fetch featured products for showcase
  const featuredProducts = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  return (
    <>
      {/* ══ HERO ══ */}
      <section className="landing-hero">
        <div className="hero-glow-1" />
        <div className="hero-glow-2" />
        <div className="hero-grid-overlay" />
        
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Hệ thống phân phối gạo #1 Việt Nam
          </div>

          <h1 className="hero-title">
            Kết nối <span className="accent-gold">Nông trại</span>
            <br />
            Tới <span className="accent-emerald">Mọi nhà</span>
          </h1>

          <p className="hero-subtitle">
            Nền tảng quản lý chuỗi cung ứng gạo toàn diện — từ nguồn nguyên liệu, 
            đóng gói, vận chuyển đến phân phối đại lý trên toàn quốc.
          </p>

          <div className="hero-actions">
            <Link href="/register" className="hero-btn-primary">
              Bắt đầu miễn phí
              <ArrowRight size={18} />
            </Link>
            <Link href="/products" className="hero-btn-secondary">
              Khám phá sản phẩm
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">500<span className="gold">+</span></div>
              <div className="hero-stat-label">Đại lý phân phối</div>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <div className="hero-stat-value">50<span className="gold">K</span></div>
              <div className="hero-stat-label">Tấn gạo mỗi năm</div>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <div className="hero-stat-value">63<span className="gold">/</span>63</div>
              <div className="hero-stat-label">Tỉnh thành phủ sóng</div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section className="landing-section landing-section-light">
        <div className="section-inner">
          <div className="features-header">
            <div className="section-eyebrow">
              <span className="section-eyebrow-line" />
              Tại sao chọn Rice ERP
            </div>
            <h2 className="section-heading" style={{ color: 'var(--color-text-primary)' }}>
              Giải pháp toàn diện cho<br />chuỗi cung ứng gạo
            </h2>
            <p className="section-desc">
              Từ quản lý tồn kho, phân phối đại lý đến chăm sóc cộng tác viên — 
              tất cả trong một nền tảng duy nhất.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon feature-icon-green">
                <Truck size={24} />
              </div>
              <h3>Phân phối thông minh</h3>
              <p>Hệ thống tự động phân bổ đơn hàng cho đại lý gần nhất, tối ưu chi phí vận chuyển và thời gian giao hàng.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon feature-icon-gold">
                <BarChart3 size={24} />
              </div>
              <h3>Quản lý tồn kho realtime</h3>
              <p>Theo dõi số lượng, xuất nhập kho theo thời gian thực. Cảnh báo tự động khi hàng sắp hết hoặc quá hạn.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon feature-icon-blue">
                <ShieldCheck size={24} />
              </div>
              <h3>Truy xuất nguồn gốc</h3>
              <p>Mỗi bao gạo đều có mã truy xuất từ ruộng đến bàn ăn, đảm bảo minh bạch và an toàn thực phẩm.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══ PRODUCT SHOWCASE ══ */}
      {featuredProducts.length > 0 && (
        <section className="landing-section landing-section-light" style={{ paddingTop: 0 }}>
          <div className="section-inner">
            <div className="showcase-top">
              <div>
                <div className="section-eyebrow">
                  <span className="section-eyebrow-line" />
                  Sản phẩm nổi bật
                </div>
                <h2 className="section-heading" style={{ color: 'var(--color-text-primary)' }}>
                  Gạo chất lượng vàng
                </h2>
              </div>
              <Link href="/products" className="showcase-link">
                Xem tất cả sản phẩm
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="showcase-grid">
              {featuredProducts.map(p => (
                <div key={p.id} className="product-card group">
                  <div className="product-image-wrapper">
                    <img 
                      src={p.images[0] || "/about-hero.png"} 
                      alt={p.name} 
                      className="product-image"
                    />
                    <div className="sku-tag">{p.sku}</div>
                  </div>
                  <div className="product-info">
                    <h3>{p.name}</h3>
                    <p className="description line-clamp-2">{p.description}</p>
                    <div className="price-row">
                      <div className="p-price">
                        <span>{Number(p.basePrice).toLocaleString()}đ</span>
                        <span className="unit">/{p.unit}</span>
                      </div>
                      <div className="weight-tag">{Number(p.weightKg)}kg</div>
                    </div>
                    <Link href={`/products/${p.slug}`} className="btn-view-detail">
                      Xem chi tiết
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══ CTA ══ */}
      <section className="cta-section">
        <div className="cta-glow" />
        <div className="cta-inner">
          <div className="section-eyebrow" style={{ justifyContent: 'center' }}>
            <span className="section-eyebrow-line" />
            Sẵn sàng bắt đầu?
          </div>
          <h2 className="cta-heading">
            Trở thành đối tác phân phối<br />ngay hôm nay
          </h2>
          <p className="cta-desc">
            Đăng ký miễn phí, nhận hỗ trợ 1:1 từ đội ngũ Rice ERP 
            và bắt đầu kinh doanh gạo sạch chỉ trong 24 giờ.
          </p>
          <div className="cta-actions">
            <Link href="/register" className="hero-btn-primary">
              Đăng ký đối tác
              <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="hero-btn-secondary">
              Đăng nhập
            </Link>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-brand-icon">
              <Sprout size={18} color="#fbbf24" />
            </div>
            <span className="footer-brand-name">RICE<span>ERP</span></span>
          </div>
          <p className="footer-copy">© 2026 Rice ERP. Digital Harvest Platform.</p>
          <div className="footer-links">
            <Link href="/products">Sản phẩm</Link>
            <Link href="/register">Đối tác</Link>
            <Link href="/login">Đăng nhập</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
