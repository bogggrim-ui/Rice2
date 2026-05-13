
import { registry } from "@/application/registry";
import { confirmPaymentAction } from "@/app/actions/orders";
import { notFound } from "next/navigation";
import { 
  ArrowLeft, 
  Package, 
  MapPin, 
  User, 
  Clock, 
  CheckCircle2, 
  CreditCard,
  QrCode,
  ShieldCheck,
  Receipt,
  FileText,
  Activity,
  Calendar,
  Hash,
  TrendingUp,
  Map,
  Truck,
  ChevronRight,
  Phone
} from "lucide-react";
import Link from "next/link";

const orderService = registry.orderService;
const vietQrService = registry.vietQrService;

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await orderService.getOrderById(id);

  if (!order) notFound();

  const qrUrl = vietQrService.generateQrUrl(
    Number(order.finalAmount),
    `THANH TOAN DON HANG ${order.orderNumber}`
  );

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between items-end">
        <div className="flex-row" style={{ gap: '24px' }}>
          <Link 
            href="/admin/shipments" 
            className="card-premium"
            style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d' }}
          >
            <ArrowLeft size={24} />
          </Link>
          <div className="flex-col" style={{ gap: '4px' }}>
            <div className="flex-row" style={{ gap: '8px' }}>
              <span style={{ 
                background: '#f1f5f9', color: '#475569', fontSize: '10px', fontWeight: '800', 
                padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
              }}>Chi Tiết Giao Dịch</span>
              <div style={{ 
                padding: '4px 12px', borderRadius: '99px', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase',
                background: order.status === 'PAID' ? '#f0fdf4' : '#fffbeb',
                color: order.status === 'PAID' ? '#14532d' : '#d97706',
                border: `1px solid ${order.status === 'PAID' ? '#dcfce7' : '#fde68a'}`
              }}>
                {order.status === 'PAID' ? 'Đã Thanh Toán' : 'Chờ Xử Lý'}
              </div>
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
              Đơn Hàng <span style={{ color: '#14532d' }}>#{order.orderNumber}</span>
            </h1>
          </div>
        </div>

        <div className="card-premium" style={{ padding: '12px 24px', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
            <Calendar size={20} />
          </div>
          <div className="flex-col">
            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Ngày Khởi Tạo</span>
            <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>
              {order.createdAt.toLocaleDateString("vi-VN", { day: '2-digit', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Core Info */}
        <div className="col-8">
          <div className="flex-col" style={{ gap: '32px' }}>
            
            {/* Stat Summary Cards */}
            <div className="dashboard-grid">
               <div className="col-4">
                  <div className="card-premium" style={{ padding: '24px', borderTop: '4px solid #3b82f6' }}>
                     <div className="justify-between" style={{ marginBottom: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                           <TrendingUp size={20} />
                        </div>
                        <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tổng Giá Trị</span>
                     </div>
                     <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px' }}>
                        <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{Number(order.finalAmount).toLocaleString()}</p>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '4px' }}>₫</span>
                     </div>
                  </div>
               </div>

               <div className="col-4">
                  <div className="card-premium" style={{ padding: '24px', borderTop: '4px solid #14532d' }}>
                     <div className="justify-between" style={{ marginBottom: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d' }}>
                           <Package size={20} />
                        </div>
                        <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Số Lượng</span>
                     </div>
                     <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px' }}>
                        <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{order.items.reduce((sum: number, i: { quantity: number }) => sum + i.quantity, 0)}</p>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '4px' }}>Sản phẩm</span>
                     </div>
                  </div>
               </div>

               <div className="col-4">
                  <div className="card-premium" style={{ padding: '24px', borderTop: '4px solid #8b5cf6' }}>
                     <div className="justify-between" style={{ marginBottom: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                           <Activity size={20} />
                        </div>
                        <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Hoa Hồng</span>
                     </div>
                     <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px' }}>
                        <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{order.commissions.reduce((sum: number, c: { amount: any }) => sum + Number(c.amount), 0).toLocaleString()}</p>
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '4px' }}>₫</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Purchase Ledger Table */}
            <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '16px' }}>
                 <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', color: '#14532d' }}>
                    <Receipt size={20} />
                 </div>
                 <div className="flex-col">
                    <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Danh Mục Sản Phẩm</h3>
                    <span style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Chi tiết đơn hàng vật lý</span>
                 </div>
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Sản Phẩm / SKU</th>
                      <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'center' }}>Số Lượng</th>
                      <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Đơn Giá</th>
                      <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody style={{ background: 'white' }}>
                    {order.items.map((item: any) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="hover:bg-slate-50 transition-colors">
                        <td style={{ padding: '20px 32px' }}>
                          <div className="flex-row" style={{ gap: '16px' }}>
                             <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                <Package size={20} />
                             </div>
                             <div className="flex-col">
                                <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{item.product.name}</span>
                                <span style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>{item.product.sku}</span>
                             </div>
                          </div>
                        </td>
                        <td style={{ padding: '20px 32px', textAlign: 'center' }}>
                           <span style={{ padding: '6px 12px', background: '#f1f5f9', borderRadius: '8px', fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>{item.quantity}</span>
                        </td>
                        <td style={{ padding: '20px 32px', textAlign: 'right', fontSize: '14px', fontWeight: '600', color: '#64748b' }}>
                          {Number(item.unitPrice).toLocaleString()}₫
                        </td>
                        <td style={{ padding: '20px 32px', textAlign: 'right', fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>
                          {Number(item.totalPrice).toLocaleString()}₫
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ padding: '32px', background: '#f8fafc', display: 'flex', justifyContent: 'flex-end' }}>
                 <div style={{ width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="justify-between" style={{ color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>
                       <span>Tổng Giá Trị Kho</span>
                       <span>{Number(order.finalAmount).toLocaleString()}₫</span>
                    </div>
                    <div className="justify-between" style={{ color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>
                       <span>Phí Vận Hành</span>
                       <span>0₫</span>
                    </div>
                    <div style={{ height: '1px', background: '#e2e8f0', margin: '8px 0' }} />
                    <div className="justify-between" style={{ alignItems: 'flex-end' }}>
                       <span style={{ fontSize: '12px', fontWeight: '900', color: '#14532d', textTransform: 'uppercase' }}>Tổng Thanh Toán</span>
                       <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '32px', fontWeight: '900', color: '#14532d', letterSpacing: '-1px' }}>
                             {Number(order.finalAmount).toLocaleString()}
                          </span>
                          <span style={{ fontSize: '14px', marginLeft: '4px', fontWeight: '800', color: '#94a3b8' }}>₫</span>
                       </div>
                    </div>
                 </div>
              </div>
            </div>

            {/* Logistics & Commissions Grid */}
            <div className="dashboard-grid">
               <div className="col-6">
                  <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px' }}>
                       <Truck size={16} className="text-accent" />
                       <h3 style={{ fontSize: '12px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Thông Tin Giao Nhận</h3>
                    </div>
                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                       <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div className="flex-row" style={{ gap: '16px' }}>
                             <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d', border: '1px solid #e2e8f0' }}>
                                <User size={20} />
                             </div>
                             <div className="flex-col">
                                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Người Nhận</span>
                                <span style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{order.recipientName || order.user.name}</span>
                             </div>
                          </div>
                          <div className="flex-row" style={{ gap: '16px' }}>
                             <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d', border: '1px solid #e2e8f0' }}>
                                <Phone size={20} />
                             </div>
                             <div className="flex-col">
                                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Điện Thoại</span>
                                <span style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{order.recipientPhone || "N/A"}</span>
                             </div>
                          </div>
                       </div>
                       
                       <div className="flex-col" style={{ gap: '8px' }}>
                          <div className="flex-row" style={{ gap: '8px', color: '#94a3b8' }}>
                             <MapPin size={14} className="text-accent" />
                             <span style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase' }}>Địa Chỉ Giao Hàng</span>
                          </div>
                          <p style={{ fontSize: '14px', fontWeight: '600', color: '#475569', lineHeight: '1.6', background: '#fffbeb', padding: '16px', borderRadius: '12px', border: '1px solid #fef3c7' }}>
                             {order.shippingAddress || "Tại quầy / Chưa cung cấp"}
                          </p>
                       </div>
                    </div>
                  </div>
               </div>

               <div className="col-6">
                  <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px' }}>
                       <Activity size={16} className="text-accent" />
                       <h3 style={{ fontSize: '12px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Phân Bổ Hoa Hồng</h3>
                    </div>
                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
                       {order.commissions.length === 0 ? (
                         <div style={{ padding: '40px 0', textAlign: 'center', opacity: 0.3 }}>
                            <Activity size={48} style={{ margin: '0 auto 12px' }} />
                            <p style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Chưa có dữ liệu phân bổ</p>
                         </div>
                       ) : (
                         order.commissions.map((c: any) => (
                           <div key={c.userId} style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div className="flex-row" style={{ gap: '12px' }}>
                                 <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '900', color: '#14532d' }}>
                                    {(c.user.name || "User").slice(0, 2).toUpperCase()}
                                 </div>
                                 <div className="flex-col">
                                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{c.user.name || "Người dùng"}</span>
                                    <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Cấp độ F{c.level}</span>
                                 </div>
                              </div>
                              <span style={{ fontSize: '14px', fontWeight: '900', color: '#14532d' }}>+{Number(c.amount).toLocaleString()}₫</span>
                           </div>
                         ))
                       )}
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Payment & Timeline */}
        <div className="col-4">
          <div className="flex-col" style={{ gap: '32px' }}>
            
            {/* Payment Protocol Card */}
            <div className="card-premium" style={{ padding: '0', overflow: 'hidden', borderTop: '4px solid #14532d' }}>
               <div style={{ padding: '20px 24px', background: '#f0fdf4', borderBottom: '1px solid #dcfce7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="flex-row" style={{ gap: '10px' }}>
                     <CreditCard size={18} className="text-accent" />
                     <h3 style={{ fontSize: '12px', fontWeight: '900', color: '#14532d', textTransform: 'uppercase' }}>Cổng Thanh Toán</h3>
                  </div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#14532d', animation: 'pulse 2s infinite' }} />
               </div>
               
               <div style={{ padding: '32px' }}>
                 {order.status === "DRAFT" || order.status === "PENDING_PAYMENT" ? (
                   <div className="flex-col" style={{ gap: '32px', alignItems: 'center' }}>
                      {qrUrl ? (
                      <div style={{ padding: '16px', background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                         <img src={qrUrl} alt="VietQR" style={{ width: '200px', height: '200px', objectFit: 'contain' }} />
                      </div>
                      ) : (
                      <p style={{ textAlign: 'center', fontSize: '14px', color: '#64748b', lineHeight: 1.6, maxWidth: '280px' }}>
                        Chưa cấu hình tài khoản nhận (đặt <code style={{ fontSize: '12px' }}>BANK_ACCOUNT_NO</code> và <code style={{ fontSize: '12px' }}>BANK_ACCOUNT_NAME</code> trong env) nên không tạo được VietQR.
                      </p>
                      )}
                      
                      <div className="flex-col" style={{ width: '100%', gap: '16px' }}>
                         <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div className="justify-between">
                               <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Số Tiền</span>
                               <span style={{ fontSize: '18px', fontWeight: '900', color: '#14532d' }}>{Number(order.finalAmount).toLocaleString()}₫</span>
                            </div>
                            <div className="justify-between">
                               <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Nội Dung</span>
                               <span style={{ fontSize: '11px', fontWeight: '900', color: '#0f172a' }}>{order.orderNumber}</span>
                            </div>
                         </div>

                         <form action={async (formData) => { await confirmPaymentAction(formData); }} className="flex-col" style={{ gap: '12px' }}>
                           <input type="hidden" name="orderId" value={order.id} />
                           <div style={{ position: 'relative' }}>
                              <FileText size={16} style={{ position: 'absolute', left: '16px', top: '16px', color: '#94a3b8' }} />
                              <input 
                                name="referenceCode" 
                                placeholder="Nhập mã giao dịch ngân hàng..." 
                                style={{ width: '100%', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 14px 14px 44px', fontSize: '14px', fontWeight: '700', outline: 'none' }}
                                required 
                              />
                           </div>
                           <button type="submit" className="btn-primary" style={{ width: '100%', padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '13px', fontWeight: '900' }}>
                             <CheckCircle2 size={20} />
                             XÁC NHẬN THANH TOÁN
                           </button>
                         </form>
                      </div>
                   </div>
                 ) : (
                   <div className="flex-col" style={{ gap: '24px', alignItems: 'center', textAlign: 'center' }}>
                      <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#f0fdf4', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #dcfce7' }}>
                         <CheckCircle2 size={40} />
                      </div>
                      <div className="flex-col" style={{ gap: '8px' }}>
                         <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>Giao Dịch Hợp Lệ</h3>
                         <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500', lineHeight: '1.5' }}>Đơn hàng đã được xác thực thanh toán và ghi nhận vào sổ cái hệ thống.</p>
                      </div>
                      
                      <div className="flex-col" style={{ width: '100%', gap: '8px' }}>
                         <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mã Xác Thực</span>
                            <span style={{ fontSize: '12px', fontWeight: '900', color: '#14532d' }}>{order.payments[0]?.referenceCode || "SYSTEM_OK"}</span>
                         </div>
                         <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Thời Gian</span>
                            <span style={{ fontSize: '12px', fontWeight: '900', color: '#0f172a' }}>{order.payments[0]?.paidAt?.toLocaleTimeString("vi-VN")}</span>
                         </div>
                      </div>
                   </div>
                 )}
               </div>
            </div>

            {/* Timeline Section */}
            <div className="card-premium" style={{ padding: '32px' }}>
               <div className="flex-row" style={{ gap: '12px', color: '#94a3b8', marginBottom: '32px' }}>
                  <Clock size={16} />
                  <span style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>Lộ Trình Đơn Hàng</span>
               </div>
               
               <div className="flex-col" style={{ gap: '32px', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '11px', top: '24px', bottom: '0', width: '2px', background: '#f1f5f9' }} />
                  
                  <div className="flex-row" style={{ gap: '20px', position: 'relative', zIndex: 1 }}>
                     <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#14532d', border: '4px solid white', boxShadow: '0 0 0 1px #14532d' }} />
                     <div className="flex-col" style={{ gap: '4px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>Khởi Tạo Đơn Hàng</span>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#94a3b8' }}>{order.createdAt.toLocaleString("vi-VN")}</span>
                     </div>
                  </div>

                  {order.status === 'PAID' && (
                     <div className="flex-row" style={{ gap: '20px', position: 'relative', zIndex: 1 }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#14532d', border: '4px solid white', boxShadow: '0 0 0 1px #14532d' }} />
                        <div className="flex-col" style={{ gap: '4px' }}>
                           <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>Thanh Toán Thành Công</span>
                           <span style={{ fontSize: '11px', fontWeight: '600', color: '#94a3b8' }}>{order.payments[0]?.paidAt?.toLocaleString("vi-VN")}</span>
                        </div>
                     </div>
                  )}

                  <div className="flex-row" style={{ gap: '20px', position: 'relative', zIndex: 1, opacity: 0.4 }}>
                     <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#cbd5e1', border: '4px solid white', boxShadow: '0 0 0 1px #cbd5e1' }} />
                     <div className="flex-col" style={{ gap: '4px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>Đang Giao Hàng</span>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#94a3b8' }}>Đang chờ điều phối...</span>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
