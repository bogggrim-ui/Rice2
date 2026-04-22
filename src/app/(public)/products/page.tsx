import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import Link from "next/link";
import "../../marketplace.css";

export const metadata = getMetadata();

export default async function MarketplacePage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="products-container">
      <header className="marketplace-header">
        <div className="nexus-badge-protocol mb-6 mx-auto">Rice ERP Distribution</div>
        <h1>Gạo Sạch & Đặc Sản Việt</h1>
        <p className="text-slate-400 text-lg">Hệ thống phân phối uy tín, chất lượng vàng từ tâm. Mỗi hạt gạo là một lời cam kết về sức khỏe và hương vị truyền thống.</p>
      </header>

      <div className="products-grid">
        {products.map(p => (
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2 group-hover:translate-x-1 transition-transform"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
                </Link>
              </div>
           </div>
        ))}
      </div>
    </div>
  );
}

