import { prisma } from "@/infrastructure/database/client";
import { getMetadata } from "@/infrastructure/seo/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getFirstImage } from "@/lib/image-utils";
import { PublicProductImage } from "@/components/public/PublicProductImage";
import RFQButton from "@/components/marketplace/RFQButton";

import { auth } from "@/infrastructure/auth/auth";
import "../../../marketplace.css";
import B2BProductActions from "@/app/components/B2BProductActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return getMetadata("Không tìm thấy sản phẩm");
  return getMetadata(p.name, p.description ?? undefined, p.slug);
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const userId = session?.user?.id;
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      batches: {
        where: { status: 'AVAILABLE' },
        orderBy: { receivedAt: 'desc' },
        take: 1
      },
      wholesaleTiers: {
        orderBy: { minQty: 'asc' }
      },
      certifications: true
    }
  });

  if (!p) notFound();

  const totalStock = p.batches.reduce((sum: number, b: { quantity: number }) => sum + Number(b.quantity), 0);
  const latestBatch = p.batches[0];

  return (
    <div className="product-detail-container">
      <div className="pd-layout">
        <div className="pd-visual glass-card">
          <div className="pd-main-img">
            <PublicProductImage
              src={getFirstImage(p.images)}
              alt={p.name}
              loading="eager"
              className="pd-cover-img"
            />
            <span className="pd-sku-tag">{p.sku}</span>
          </div>
        </div>

        <div className="pd-content">
          <nav className="breadcrumb">
            <Link href="/marketplace">Marketplace</Link> / <span>{p.name}</span>
          </nav>

          <span className="b2b-badge">Nông sản sỉ</span>
          <h1 className="pd-title">{p.name}</h1>
          <p className="pd-price">
            <span className="amt">{Number(p.basePrice).toLocaleString()}đ</span>
            <span className="unit">/{p.unit}</span>
          </p>

          {/* Wholesale Pricing Tiers */}
          {p.wholesaleTiers.length > 0 && (
            <div className="wholesale-pricing-table">
              <div className="wpt-header">Bảng giá bán sỉ</div>
              {p.wholesaleTiers.map(tier => (
                <div key={tier.id} className="wpt-row">
                  <span className="qty">Mua từ {tier.minQty} {p.unit}</span>
                  <span className="price">{Number(tier.price).toLocaleString()}đ</span>
                </div>
              ))}
            </div>
          )}

          {/* Certifications */}
          {p.certifications.length > 0 && (
            <div className="certifications-row">
              {p.certifications.map(cert => (
                <div key={cert.id} className="cert-badge" title={cert.description || ""}>
                  <img src={cert.imageUrl || "/leaf-icon.png"} alt={cert.name} width={16} height={16} style={{ filter: 'hue-rotate(90deg)' }} />
                  {cert.name}
                </div>
              ))}
            </div>
          )}

          <div className="pd-description glass-card" style={{ marginTop: '24px' }}>
            <h4>Mô tả nông sản</h4>
            <p>{p.description}</p>
          </div>

          {/* Quality Metrics from latest batch */}
          {latestBatch && (latestBatch.moisture || latestBatch.impurity) && (
            <div className="quality-card">
              <h5>Thông số chất lượng (Lô: {latestBatch.batchCode})</h5>
              <div className="quality-grid">
                {latestBatch.moisture && (
                  <div className="quality-item">
                    <label>Độ ẩm</label>
                    {Number(latestBatch.moisture)}%
                  </div>
                )}
                {latestBatch.impurity && (
                  <div className="quality-item">
                    <label>Tạp chất</label>
                    {Number(latestBatch.impurity)}%
                  </div>
                )}
              </div>
              <RFQButton 
                productId={p.id}
                productName={p.name}
                userId={userId || ""}
                unit={p.unit}
              />
            </div>
          )}

          <div className="pd-meta-grid">
            <div className="meta-item">
              <label>Đơn tối thiểu (MOQ)</label>
              <span>{p.moq} {p.unit}</span>
            </div>
            <div className="meta-item">
              <label>Sản lượng sẵn có</label>
              <span className={totalStock > 0 ? "text-success" : "text-error"}>
                {totalStock > 0 ? `${totalStock} ${p.unit}` : "Liên hệ nhập hàng"}
              </span>
            </div>
          </div>

          <B2BProductActions 
            productId={p.id} 
            productName={p.name} 
            totalStock={totalStock} 
          />
        </div>
      </div>
    </div>
  );
}
