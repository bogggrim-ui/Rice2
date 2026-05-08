import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import { getFirstImage } from "@/lib/image-utils";
import Link from "next/link";
import { 
  Sparkles, 
  ShoppingBag, 
  ArrowRight, 
  Search, 
  Filter, 
  ChevronRight,
  Zap,
  ShieldCheck,
  PackageCheck
} from "lucide-react";
import "../../marketplace.css";

export const dynamic = "force-dynamic";

export const metadata = getMetadata(
  "Sàn Giao Dịch Nông Sản",
  "Sàn giao dịch nông sản sỉ dành cho đại lý và nhà thu mua số lượng lớn. Giá tốt nhất từ kho tổng."
);

export default async function MarketplacePage({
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

    const [categoriesRes, productsRes] = await Promise.all([
      prisma.category.findMany({
        orderBy: { name: "asc" },
      }),
      prisma.product.findMany({
        where: { 
          isActive: true,
          category: categorySlug ? { slug: categorySlug } : undefined
        },
        include: { 
          category: true,
          wholesaleTiers: {
            orderBy: { minQty: 'asc' }
          }
        },
        orderBy: { createdAt: "desc" }
      })
    ]);

    categories = categoriesRes;
    products = productsRes;
  } catch (error) {
    console.error("❌ Error fetching marketplace data:", error);
  }

  return (
    <div className="marketplace-container">
      {/* Premium Header */}
      <header className="marketplace-header animate-reveal">
        <div className="status-pill premium" style={{ margin: '0 auto 24px' }}>
          <Sparkles size={12} style={{ marginRight: '6px' }} />
          B2B Marketplace Protocol
        </div>
        <h1>
          Sàn Giao Dịch <span style={{ color: 'var(--color-primary)' }}>Nông Sản</span>
        </h1>
        <p>
          Hệ thống giao dịch sỉ trực tiếp từ Admin và Kho tổng. Dành cho các cá nhân và tổ chức thu mua số lượng lớn với đặc quyền giá gốc.
        </p>
      </header>

      {/* Filter Bar Bento */}
      <div className="card-premium animate-reveal delay-1 filter-container" style={{ padding: '12px', background: 'white', border: '1px solid #f1f5f9', borderRadius: '24px' }}>
        <div className="category-filter-bar" style={{ justifyContent: 'flex-start', margin: 0 }}>
          <Link 
            href="/marketplace"
            className={`status-pill ${!categorySlug ? 'premium' : ''}`}
            style={{ 
              padding: '12px 24px', 
              fontSize: '14px', 
              fontWeight: '800', 
              border: 'none', 
              background: !categorySlug ? 'var(--color-primary)' : 'transparent',
              color: !categorySlug ? 'white' : 'var(--color-text-muted)',
              borderRadius: '16px'
            }}
          >
            Tất cả sản phẩm
          </Link>
          {categories.map((cat: { id: string; name: string; slug: string }) => (
            <Link 
              key={cat.id}
              href={`/marketplace?category=${cat.slug}`}
              className={`status-pill ${categorySlug === cat.slug ? 'premium' : ''}`}
              style={{ 
                padding: '12px 24px', 
                fontSize: '14px', 
                fontWeight: '800', 
                border: 'none', 
                background: categorySlug === cat.slug ? 'var(--color-primary)' : 'transparent',
                color: categorySlug === cat.slug ? 'white' : 'var(--color-text-muted)',
                borderRadius: '16px'
              }}
            >
              {cat.name}
            </Link>
          ))}
        </div>
        <div className="flex-row" style={{ gap: '12px', paddingRight: '12px' }}>
           <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
              <input 
                placeholder="Tìm sản phẩm sỉ..." 
                style={{ padding: '12px 16px 12px 48px', borderRadius: '16px', border: '1px solid #f1f5f9', fontSize: '14px', width: '240px', outline: 'none', background: '#f8fafc' }} 
              />
           </div>
        </div>
      </div>

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '32px' }}>
        {products.length > 0 ? (
          products.map((p, idx) => (
            <div key={p.id} className="product-card animate-reveal group" style={{ padding: '0', overflow: 'hidden', animationDelay: `${0.05 * idx}s`, border: '1px solid #f1f5f9', background: 'white' }}>
                <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden' }}>
                  <img 
                    src={getFirstImage(p.images, "/about-hero.png")} 
                    alt={p.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                    className="group-hover:scale-110"
                  />
                  <div style={{ position: 'absolute', top: '20px', left: '20px', padding: '6px 14px', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', color: 'white', borderRadius: '10px', fontSize: '11px', fontWeight: '900', letterSpacing: '0.05em' }}>
                    {p.sku}
                  </div>
                  {p.wholesaleTiers.length > 0 && (
                    <div style={{ position: 'absolute', top: '20px', right: '20px', padding: '6px 14px', background: 'var(--color-primary)', color: 'white', borderRadius: '10px', fontSize: '11px', fontWeight: '900' }}>
                      ƯU ĐÃI B2B
                    </div>
                  )}
                </div>
                
                <div style={{ padding: '24px' }}>
                  <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{p.name}</h3>
                  </div>
                  <p className="description" style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
                    {p.description}
                  </p>
                  <Link href="/marketplace" className="btn-view-detail" style={{ textDecoration: 'none' }}>
                    Xem giá sỉ
                  </Link>
                </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <h3>Chưa có sản phẩm</h3>
            <p>Hệ thống hiện chưa có sản phẩm sỉ trong danh mục này.</p>
          </div>
        )}
      </div>
    </div>
  );
}
 }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '900', color: 'var(--color-text-pri