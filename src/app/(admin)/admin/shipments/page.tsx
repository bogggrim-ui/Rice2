import { OrderService } from "@/application/use-cases/OrderService";
import { completeOrderAction } from "@/app/actions/shipments";
import { 
  Truck, 
  MapPin, 
  Phone, 
  User, 
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  PackageCheck,
  CreditCard,
  Package,
  Activity,
  ChevronRight
} from "lucide-react";

const orderService = new OrderService();

export default async function AdminShipmentsPage() {
  const activeShipments = await orderService.getActiveShipments();

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f1f5f9', color: '#475569', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Fulfillment Center</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Quản lý <span style={{ color: '#14532d' }}>Vận chuyển</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={16} className="text-accent" /> Theo dõi lộ trình giao hàng và điều phối hoa hồng tự động.
          </p>
        </div>
      </div>

      {/* Shipment Grid */}
      <div className="dashboard-grid">
        {activeShipments.length === 0 ? (
          <div className="col-12">
            <div className="card-premium" style={{ padding: '80px', textAlign: 'center', borderStyle: 'dashed' }}>
               <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: '#f8fafc', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
                  <PackageCheck size={32} />
               </div>
               <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a' }}>Hệ Thống Đang Trống</h3>
               <p style={{ color: '#94a3b8', maxWidth: '320px', margin: '8px auto' }}>Toàn bộ đơn hàng đã được xử lý và hoàn tất vận chuyển.</p>
            </div>
          </div>
        ) : (
          activeShipments.map(s => (
            <div key={s.id} className="col-6">
              <div className="card-premium" style={{ padding: '0', overflow: 'hidden', borderLeft: '4px solid #14532d' }}>
                <div style={{ padding: '24px 32px' }}>
                  {/* Card Header */}
                  <div className="justify-between" style={{ marginBottom: '24px' }}>
                    <div className="flex-col">
                      <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Mã Đơn Hàng</span>
                      <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>#{s.orderNumber}</h3>
                    </div>
                    <div className="flex-col" style={{ alignItems: 'flex-end', gap: '8px' }}>
                      <div style={{ 
                        padding: '4px 12px', borderRadius: '6px', background: '#f0fdf4', border: '1px solid #dcfce7',
                        display: 'flex', alignItems: 'center', gap: '6px'
                      }}>
                         <Clock size={12} className="text-accent" />
                         <span style={{ fontSize: '10px', fontWeight: '800', color: '#14532d', textTransform: 'uppercase' }}>{s.status}</span>
                      </div>
                      <div className="flex-row" style={{ gap: '6px', color: '#94a3b8' }}>
                         <Calendar size={12} />
                         <span style={{ fontSize: '11px', fontWeight: '700' }}>{s.createdAt.toLocaleDateString("vi-VN")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info Box */}
                  <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '20px', border: '1px solid #f1f5f9', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                    <div className="flex-col" style={{ gap: '12px' }}>
                      <div className="flex-row" style={{ gap: '12px' }}>
                         <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #e2e8f0' }}>
                            <User size={14} />
                         </div>
                         <div className="flex-col">
                            <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Người Nhận</span>
                            <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{s.recipientName || s.user.name}</span>
                         </div>
                      </div>
                      <div className="flex-row" style={{ gap: '12px' }}>
                         <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #e2e8f0' }}>
                            <Phone size={14} />
                         </div>
                         <div className="flex-col">
                            <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Điện Thoại</span>
                            <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{s.recipientPhone || "N/A"}</span>
                         </div>
                      </div>
                    </div>

                    <div className="flex-row" style={{ gap: '12px', alignItems: 'flex-start' }}>
                       <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', border: '1px solid #e2e8f0' }}>
                          <MapPin size={14} />
                       </div>
                       <div className="flex-col">
                          <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Địa Chỉ Giao Hàng</span>
                          <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569', lineHeight: '1.4' }}>{s.shippingAddress || "Chưa cung cấp"}</span>
                       </div>
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="flex-row" style={{ gap: '8px', flexWrap: 'wrap', marginBottom: '32px' }}>
                     {s.items.map((item, idx) => (
                       <div key={idx} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Package size={12} className="text-accent" />
                          <span style={{ fontSize: '11px', fontWeight: '900', color: '#14532d' }}>{item.quantity}×</span>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>{item.product.name}</span>
                       </div>
                     ))}
                  </div>

                  {/* Actions */}
                  <div className="flex-row" style={{ gap: '12px' }}>
                    <form action={async (formData) => { await completeOrderAction(formData); }} style={{ flex: 1 }}>
                      <input type="hidden" name="orderId" value={s.id} />
                      <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '13px', fontWeight: '900' }}>
                        <CheckCircle2 size={18} />
                        XÁC NHẬN GIAO & TRẢ HOA HỒNG
                      </button>
                    </form>
                    <button style={{ padding: '16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#64748b', cursor: 'pointer' }}>
                       <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Analytics Footer */}
      <div className="dashboard-grid">
         <div className="col-4">
            <div className="card-premium" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px' }}>
               <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#f0fdf4', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Truck size={28} />
               </div>
               <div className="flex-col">
                  <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Đang Vận Chuyển</span>
                  <span style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{activeShipments.filter(s => s.status === 'SHIPPING').length}</span>
               </div>
            </div>
         </div>
         <div className="col-4">
            <div className="card-premium" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px' }}>
               <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PackageCheck size={28} />
               </div>
               <div className="flex-col">
                  <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Chờ Thanh Toán</span>
                  <span style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{activeShipments.filter(s => s.status === 'PAID').length}</span>
               </div>
            </div>
         </div>
         <div className="col-4">
            <div className="card-premium" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px' }}>
               <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#f8fafc', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={28} />
               </div>
               <div className="flex-col">
                  <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Hiệu Suất Logistics</span>
                  <span style={{ fontSize: '24px', fontWeight: '900', color: '#14532d' }}>98.2%</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
