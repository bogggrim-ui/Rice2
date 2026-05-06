import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import Link from "next/link";
import "../../products.css";

export const dynamic = "force-dynamic";

export const metadata = getMetadata(
  "Danh mục Nông sản",
  "Khám phá mạng lưới cung ứng nông sản sạch, chất lượng cao từ các vùng nguyên liệu tiêu chuẩn."
);

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const categorySlug = (await searchParams).category;

  const products = await prisma.product.findMany({
    where: { 
      isActive: true,
      category: categorySlug ? { slug: categorySlug } : undefined
    },
    include: { 
      category: true,
      certifications: true
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="marketplace-container">
      <header className="hero-section">
        <div className="brand-tag mb-4 justify-center">Product Showcase</div>
        <h1 className="hero-title">Mạng Lưới Nông Sản Việt</h1>
        <p className="hero-subtitle">
          Khám phá danh mục nông sản chất lượng cao được quản lý và kiểm duyệt nghiêm ngặt trong hệ sinh thái AgriSystem.
        </p>
      </header>

      <div className="category-filter-bar mb-12" style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <Link 
          href="/products"
          className={`category-filter-item ${!categorySlug ? 'active' : ''}`}
        >
          Tất cả
        </Link>
        {categories.map((cat) => (
          <Link 
            key={cat.id}
            href={`/products?category=${cat.slug}`}
            className={`category-filter-item ${categorySlug === cat.slug ? 'active' : ''}`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="product-grid">
        {products.length > 0 ? (
          products.map(p => (
            <div key={p.id} className="p-card">
              <div className="p-image-placeholder">
                <img 
                  src={p.images[0] || "/about-hero.png"} 
                  alt={p.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div className="p-sku-badge">{p.sku}</div>
                <div className="gradient-overlay"></div>
              </div>
              
              <div className="p-details">
                <div style={{ fontSize: '10px', color: '#fbbf24', fontWeight: '800', marginBottom: '8px', textTransform: 'uppercase' }}>
                  {p.category?.name || 'Nông sản'}
                </div>
                <h3>{p.name}</h3>
                <p className="p-desc line-clamp-2">{p.description}</p>
                
                <div className="p-footer">
                  <div className="p-price">
                    <span className="unit">Đang triển khai tại nhiều tỉnh thành</span>
                  </div>
                  <Link href="/marketplace" className="btn-buy" style={{ textDecoration: 'none' }}>
                    Xem giá sỉ
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px 0', opacity: 0.5 }}>
            <p>Hiện chưa có sản phẩm nào trong danh mục này.</p>
          </div>
        )}
      </div>

      <section style={{ marginTop: '120px', padding: '80px', background: '#020a05', borderRadius: '32px', color: 'white', textAlign: 'center' }}>
        <h2 style={{ fontSize: '32px', fontWeight: '900', marginBottom: '24px' }}>Bạn là nhà thu mua số lượng lớn?</h2>
        <p style={{ opacity: 0.7, marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
          Truy cập Sàn giao dịch Marketplace để xem bảng giá sỉ chi tiết theo từng cấp độ và thực hiện đặt hàng trực tiếp từ hệ thống kho tổng.
        </p>
        <Link href="/marketplace" className="btn-primary" style={{ display: 'inline-flex', margin: '0 auto' }}>
          Vào Marketplace ngay
        </Link>
      </section>
    </div>
  );
}
