import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import Link from "next/link";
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
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const categorySlug = (await searchParams).category;

  const products = await prisma.product.findMany({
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
  });

  return (
    <div className="products-container">
      <header className="marketplace-header">
        <div className="nexus-badge-protocol mb-6 mx-auto">AgriSystem B2B Exchange</div>
        <h1>Sàn Giao Dịch Nông Sản</h1>
        <p className="text-slate-400 text-lg">Hệ thống giao dịch sỉ trực tiếp từ Admin và Kho tổng. Dành cho các cá nhân và tổ chức thu mua số lượng lớn.</p>
      </header>

      <div className="category-filter-bar">
        <Link 
          href="/marketplace"
          className={`category-filter-item ${!categorySlug ? 'active' : ''}`}
        >
          Tất cả
        </Link>
        {categories.map((cat: { id: string; name: string; slug: string }) => (
          <Link 
            key={cat.id}
            href={`/marketplace?category=${cat.slug}`}
            className={`category-filter-item ${categorySlug === cat.slug ? 'active' : ''}`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="products-grid">
        {products.length > 0 ? (
          products.map(p => (
            <div key={p.id} className="product-card group">
                <div className="product-image-wrapper">
                  <img 
                    src={p.images[0] || "/about-hero.png"} 
                    alt={p.name} 
                    className="product-image"
                  />
                  <div className="sku-tag">{p.sku}</div>
                  {p.wholesaleTiers.length > 0 && (
                    <div className="wholesale-badge-overlay">
                      GIÁ SỈ B2B
                    </div>
                  )}
                </div>
                
                <div className="product-info">
                  <h3>{p.name}</h3>
                  <p className="description line-clamp-2">{p.description}</p>
                  
                  <div className="price-row">
                    <div className="p-price">
                      {p.wholesaleTiers.length > 0 ? (
                        <>
                          <span className="text-xs block text-slate-400 mb-0.5">Từ:</span>
                          <span className="text-emerald-400 font-bold">{Number(p.wholesaleTiers[p.wholesaleTiers.length - 1].price).toLocaleString()}đ</span>
                          <span className="unit">/{p.unit}</span>
                        </>
                      ) : (
                        <>
                          <span>{Number(p.basePrice).toLocaleString()}đ</span>
                          <span className="unit">/{p.unit}</span>
                        </>
                      )}
                    </div>
                    {p.moq > 1 && (
                      <div className="moq-badge-tag">MOQ: {p.moq}{p.unit}</div>
                    )}
                  </div>
                  
                  <Link href={`/marketplace/${p.slug}`} className="btn-view-detail">
                    Đặt hàng sỉ
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2 group-hover:translate-x-1 transition-transform"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                  </Link>
                </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-slate-400">
             <div className="text-4xl mb-4">📦</div>
             <p>Hiện chưa có sản phẩm giao dịch trong danh mục này.</p>
          </div>
        )}
      </div>
    </div>
  );
}
