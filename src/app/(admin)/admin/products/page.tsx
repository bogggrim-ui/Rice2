import { InventoryService } from "@/application/use-cases/InventoryService";
import { upsertProductAction } from "@/app/actions/products";
import { 
  Plus, 
  Package, 
  Image as ImageIcon, 
  TrendingUp, 
  ArrowUpRight,
  Database,
  Layers,
  ChevronRight,
  Zap,
  FileDown
} from "lucide-react";

const inventoryService = new InventoryService();

export default async function AdminProductsPage() {
  const products = await inventoryService.getInventoryOverview();

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Kho Hàng Trung Tâm</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Quản Lý <span style={{ color: '#14532d' }}>Sản Phẩm</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={16} className="text-accent" /> Quản lý danh mục và điều phối tồn kho hệ thống toàn quốc.
          </p>
        </div>
        
        <div className="flex-row" style={{ gap: '16px' }}>
           <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px' }}>
             <FileDown size={18} />
             Xuất Báo Cáo
           </button>
           <button className="btn-primary" style={{ padding: '12px 24px' }}>
             <Plus size={18} />
             Thêm Sản Phẩm
           </button>
        </div>
      </div>

      {/* Product List Table */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '20px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Sản phẩm & SKU</th>
                <th style={{ padding: '20px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Quy cách</th>
                <th style={{ padding: '20px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Giá niêm yết</th>
                <th style={{ padding: '20px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Tồn kho (KG)</th>
                <th style={{ padding: '20px 24px', textAlign: 'right', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px 24px' }}>
                    <div className="flex-row" style={{ gap: '16px' }}>
                      <div style={{ position: 'relative' }}>
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover', background: '#f8fafc', border: '1px solid #e2e8f0' }} alt={p.name} />
                        ) : (
                          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                             <ImageIcon size={20} />
                          </div>
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>{p.name}</div>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.5px' }}>{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>{Number(p.weightKg)} {p.unit}</span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div className="flex-col" style={{ gap: '2px' }}>
                      <span style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{Number(p.basePrice).toLocaleString()}₫</span>
                      <span style={{ fontSize: '10px', color: '#16a34a', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                         <TrendingUp size={10} /> Đang áp dụng
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ 
                      display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '8px', 
                      fontSize: '13px', fontWeight: '800', background: p.stock > 100 ? '#f0fdf4' : '#fef2f2', 
                      color: p.stock > 100 ? '#16a34a' : '#ef4444', border: '1px solid currentColor'
                    }}>
                      <Package size={14} />
                      {p.stock.toLocaleString()}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <div className="flex-row" style={{ justifyContent: 'flex-end', gap: '8px' }}>
                       <button className="btn-outline" style={{ padding: '8px' }}><Plus size={16} /></button>
                       <button className="btn-outline" style={{ padding: '8px' }}><ChevronRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Management Cards Section */}
      <div className="dashboard-grid">
        <div className="col-8">
          <div className="card-premium" style={{ border: '2px dashed #e2e8f0', background: 'transparent', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px' }}>Thêm Giống Gạo Mới</h2>
              <p style={{ color: '#64748b', fontWeight: '500' }}>Thiết lập thông số kỹ thuật cho sản phẩm mới trong hệ thống.</p>
            </div>
            
            <form action={async (fd) => { "use server"; await upsertProductAction(fd); }} className="flex-col" style={{ gap: '24px' }}>
              <div className="stat-grid-3" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="flex-col" style={{ gap: '8px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Tên sản phẩm</label>
                  <input name="name" placeholder="Gạo ST25 Thượng Hạng" style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} required />
                </div>
                <div className="flex-col" style={{ gap: '8px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Mã SKU</label>
                  <input name="sku" placeholder="ST25-PREMIUM-5KG" style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} required />
                </div>
              </div>

              <div className="stat-grid-3">
                <div className="flex-col" style={{ gap: '8px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Khối lượng (KG)</label>
                  <input name="weightKg" type="number" placeholder="5" style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} required />
                </div>
                <div className="flex-col" style={{ gap: '8px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Giá niêm yết (₫)</label>
                  <input name="basePrice" type="number" placeholder="350000" style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '16px', fontWeight: '900', color: '#14532d', outline: 'none' }} required />
                </div>
                <div className="flex-col" style={{ gap: '8px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginLeft: '4px' }}>Ảnh sản phẩm (URL)</label>
                  <input name="imageUrl" placeholder="https://..." style={{ width: '100%', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none' }} />
                </div>
              </div>
              
              <button type="submit" className="btn-primary" style={{ padding: '18px', width: 'fit-content', alignSelf: 'flex-start', minWidth: '240px' }}>
                <Plus size={20} />
                Khởi Tạo Sản Phẩm
              </button>
            </form>
          </div>
        </div>

        <div className="col-4">
          <div className="card-premium" style={{ background: '#14532d', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '24px' }}>
             <div style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.1)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Package size={40} />
             </div>
             <div>
               <h3 style={{ fontSize: '22px', fontWeight: '900', marginBottom: '8px' }}>Dữ liệu đồng bộ</h3>
               <p style={{ fontSize: '13px', opacity: 0.8, lineHeight: 1.6 }}>Sản phẩm mới sẽ được tự động cập nhật lên sàn thương mại và bảng giá của tất cả đại lý trong 2.4 giây.</p>
             </div>
             
             <div className="flex-col" style={{ width: '100%', gap: '12px', marginTop: '20px' }}>
               <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                  <p style={{ fontSize: '10px', opacity: 0.6, textTransform: 'uppercase', fontWeight: '800', marginBottom: '4px' }}>Dung lượng kho hiện tại</p>
                  <div style={{ fontSize: '18px', fontWeight: '900' }}>85.4%</div>
               </div>
               <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                  <p style={{ fontSize: '10px', opacity: 0.6, textTransform: 'uppercase', fontWeight: '800', marginBottom: '4px' }}>Trạng thái hệ thống</p>
                  <div style={{ fontSize: '18px', fontWeight: '900', color: '#4ade80' }}>TỐT</div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
