export const runtime = 'edge';
import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import { notFound } from "next/navigation";
import "../../../marketplace.css";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return getMetadata("Không tìm thấy sản phẩm");
  return getMetadata(p.name, p.description ?? undefined, p.slug);
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
       batches: {
          where: { status: 'AVAILABLE' }
       }
    }
  });

  if (!p) notFound();

  const totalStock = p.batches.reduce((sum: number, b: { quantity: number }) => sum + Number(b.quantity), 0);

  return (
    <div className="product-detail-container">
      <div className="pd-layout">
        <div className="pd-visual glass-card">
           <div className="pd-main-img">
              <img 
                src={p.images[0] || "/about-hero.png"} 
                alt={p.name} 
              />
              <span className="pd-sku-tag">{p.sku}</span>
           </div>
        </div>

        <div className="pd-content">
           <nav className="breadcrumb">
              <a href="/products">Sản phẩm</a> / <span>{p.name}</span>
           </nav>

           <h1 className="pd-title">{p.name}</h1>
           <p className="pd-price">
              <span className="amt">{Number(p.basePrice).toLocaleString()}đ</span>
              <span className="unit">/{p.unit}</span>
           </p>

           <div className="pd-description glass-card">
              <h4>Mô tả sản phẩm</h4>
              <p>{p.description}</p>
           </div>

           <div className="pd-meta-grid">
              <div className="meta-item">
                 <label>Khối lượng</label>
                 <span>{Number(p.weightKg)} kg</span>
              </div>
              <div className="meta-item">
                 <label>Tình trạng</label>
                 <span className={totalStock > 0 ? "text-success" : "text-error"}>
                    {totalStock > 0 ? `Còn hàng (${totalStock})` : "Hết hàng"}
                 </span>
              </div>
           </div>

           <div className="pd-actions">
              <button className="btn-buy-now" disabled={totalStock <= 0}>
                 {totalStock > 0 ? "Mua Ngay" : "Liên hệ nhập hàng"}
              </button>
              <button className="btn-ref">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                  Chia sẻ liên kết
               </button>
           </div>
        </div>
      </div>
    </div>
  );
}
