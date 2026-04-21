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
        <h1>Gạo Sạch & Đặc Sản Việt</h1>
        <p className="text-slate-500 text-lg">Hệ thống phân phối uy tín, chất lượng vàng từ tâm. Mỗi hạt gạo là một lời cam kết.</p>
      </header>

      <div className="products-grid">
        {products.map(p => (
           <div key={p.id} className="product-card">
              <span className="sku-badge">{p.sku}</span>
              <h3>{p.name}</h3>
              <p className="text-slate-500 text-sm line-clamp-3 mb-6 flex-grow">{p.description}</p>
              
              <div className="p-price">
                <span>{Number(p.basePrice).toLocaleString()}đ</span>
                <span className="unit">/{p.unit}</span>
              </div>
              
              <Link href={`/products/${p.slug}`} className="btn-view-detail">
                Xem chi tiết
              </Link>
           </div>
        ))}
      </div>
    </div>
  );
}
