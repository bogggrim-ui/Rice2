import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import { getFirstImage } from "@/lib/image-utils";
import { PublicProductImage } from "@/components/public/PublicProductImage";
import Link from "next/link";
import "../../products.css";
import "../../marketplace.css";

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
  let categories: any[] = [];
  let products: any[] = [];
  let categorySlug: string | undefined;

  try {
    const params = await searchParams;
    categorySlug = params.category;

    // Fetch categories and products in parallel for better performance
    const [categoriesRes, productsRes] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.product.findMany({
        where: { 
          isActive: true,
          category: categorySlug ? { slug: categorySlug } : undefined
        },
        include: { 
          category: true,
          certifications: true
        },
        orderBy: { createdAt: "desc" }
      })
    ]);

    categories = categoriesRes;
    products = productsRes;
  } catch (error) {
    console.error("❌ Error fetching catalog data:", error);
    // In case of error, we can still render the page with empty data 
    // or Next.js will catch it if we re-throw. 
    // For now, we'll show an empty state with a message.
  }

  return (
    <div className="marketplace-container">
      <header className="hero-section">
        <div className="brand-tag mb-4 justify-center" style={{ display: 'inline-flex' }}>Product Showcase</div>
        <h1 className="hero-title">Mạng Lưới Nông Sản Việt</h1>
        <p className="hero-subtitle">
          Khám phá danh mục nông sản chất lượng cao được quản lý và kiểm duyệt nghiêm ngặt trong hệ sinh thái AgriSystem.
        </p>
      </header>

      <div className="category-filter-bar">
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
            <div key={p.id} className="product-card animate-reveal" style={{ padding: 0 }}>
              <div className="product-image-wrapper">
                <PublicProductImage
                  src={getFirstImage(p.images)}
                  alt=""
                  className="product-image"
                />
                <div className="sku-tag">
                  {p.sku}
                </div>
              </div>
              
              <div className="product-info" style={{ padding: '32px' }}>
                <div style={{ fontSize: '11px', color: 'var(--color-primary-light)', fontWeight: '800', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {p.category?.name || 'Nông sản'}
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: '850', marginBottom: '16px', color: 'var(--color-text-primary)' }}>{p.name}</h3>
                <p className="description" style={{ fontSize: '14px', color: 'var(--color-text-muted)', lineHeight: '1.6', marginBottom: '24px' }}>
                  {p.description}
                </p>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 18px', background: '#f8fafc', borderRadius: '14px', border: '1px solid var(--color-border)', marginBottom: '24px' }}>
                   <div style={{ width: '8px', height: '8px', background: 'var(--color-primary-light)', borderRadius: '50%', boxShadow: '0 0 10px var(--color-primary-light)' }}></div>
                   <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-text-primary)' }}>Đang triển khai tại nhiều tỉnh thành</span>
                </div>
                
                <Link href="/marketplace" className="btn-view-detail" style={{ textDecoration: 'none' }}>
                  Xem giá sỉ tại Marketplace
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px 0', opacity: 0.5 }}>
            <p>Hiện chưa có sản phẩm nào trong danh mục này hoặc hệ thống đang bảo trì.</p>
          </div>
        )}
      </div>

      <section className="cta-section">
        <h2>Bạn là nhà thu mua số lượng lớn?</h2>
        <p>
          Truy cập Sàn giao dịch Marketplace để xem bảng giá sỉ chi tiết theo từng cấp độ và thực hiện đặt hàng trực tiếp từ hệ thống kho tổng.
        </p>
        <Link href="/marketplace" className="btn-primary" style={{ display: 'inline-flex', margin: '0 auto', textDecoration: 'none' }}>
          Vào Marketplace ngay
        </Link>
      </section>
    </div>
  );
}

