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
  CreditCard
} from "lucide-react";

const orderService = new OrderService();

export default async function AdminShipmentsPage() {
  const activeShipments = await orderService.getActiveShipments();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="bg-white/5 text-muted text-[10px] font-black px-3 py-1 rounded-full border border-white/10 uppercase tracking-[0.2em]">
            Fulfillment Center
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tighter">
          Quản lý <span className="text-accent text-glow-gold">Vận chuyển</span>
        </h1>
        <p className="text-muted font-medium flex items-center gap-2">
          <Truck className="w-4 h-4 text-accent" /> Theo dõi trạng thái giao hàng và điều phối hoa hồng hệ thống.
        </p>
      </div>

      {/* Shipment Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {activeShipments.length === 0 ? (
          <div className="col-span-full glass-card p-20 flex flex-col items-center justify-center text-center space-y-4">
             <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-muted mb-4">
                <PackageCheck size={40} />
             </div>
             <h3 className="text-xl font-display font-bold text-white">Toàn bộ đã hoàn tất</h3>
             <p className="text-muted max-w-sm">Hiện không có đơn hàng nào trong trạng thái vận chuyển hoặc chờ xác nhận.</p>
          </div>
        ) : (
          activeShipments.map(s => (
            <div key={s.id} className="glass-card group overflow-hidden border-l-4 border-l-accent">
              <div className="p-8 space-y-6">
                {/* Card Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-accent uppercase tracking-widest leading-none">Order Reference</span>
                    <h3 className="text-2xl font-display font-black text-white tracking-tighter group-hover:text-glow-gold transition-all">#{s.orderNumber}</h3>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-full flex items-center gap-2">
                       <Clock size={10} className="text-accent" />
                       <span className="text-[10px] font-black text-accent uppercase tracking-wider">{s.status}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted">
                       <Calendar size={12} />
                       <span className="text-[10px] font-bold">{s.createdAt.toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/[0.02] p-5 rounded-2xl border border-white/5">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                       <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted flex-shrink-0">
                          <User size={14} />
                       </div>
                       <div>
                          <label className="text-[9px] font-black text-muted uppercase tracking-widest block mb-1">Người nhận</label>
                          <p className="text-sm font-bold text-white leading-none">{s.recipientName || s.user.name}</p>
                       </div>
                    </div>
                    <div className="flex items-start gap-3">
                       <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted flex-shrink-0">
                          <Phone size={14} />
                       </div>
                       <div>
                          <label className="text-[9px] font-black text-muted uppercase tracking-widest block mb-1">Liên hệ</label>
                          <p className="text-sm font-bold text-white leading-none">{s.recipientPhone || "N/A"}</p>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                       <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-muted flex-shrink-0">
                          <MapPin size={14} />
                       </div>
                       <div>
                          <label className="text-[9px] font-black text-muted uppercase tracking-widest block mb-1">Địa chỉ giao hàng</label>
                          <p className="text-xs font-medium text-white/70 line-clamp-2">{s.shippingAddress || "Chưa cung cấp"}</p>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Items Summary (Mini) */}
                <div className="flex gap-2 overflow-hidden py-1">
                   {s.items.map((item, idx) => (
                     <div key={idx} className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                        <span className="text-[10px] font-black text-accent">{item.quantity}×</span>
                        <span className="text-[10px] font-bold text-white/60 truncate max-w-[100px]">{item.product.name}</span>
                     </div>
                   ))}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-4 flex items-center gap-4">
                  <form action={completeOrderAction} className="flex-1">
                    <input type="hidden" name="orderId" value={s.id} />
                    <button type="submit" className="group w-full py-4 bg-success text-bg-primary font-display font-black rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_-5px_rgba(34,197,94,0.3)]">
                      <CheckCircle2 size={18} />
                      Xác nhận Giao hàng & Trả hoa hồng
                    </button>
                  </form>
                  <button className="p-4 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-all">
                     <ArrowRight size={20} />
                  </button>
                </div>
              </div>
              
              {/* Decorative Accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl pointer-events-none group-hover:bg-accent/10 transition-all" />
            </div>
          ))
        )}
      </div>

      {/* Stats Summary Footer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
         <div className="glass-card p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/20 border border-accent/20 flex items-center justify-center text-accent">
               <Truck size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black text-muted uppercase tracking-widest">Đang vận chuyển</p>
               <p className="text-2xl font-display font-black text-white">{activeShipments.filter(s => s.status === 'SHIPPING').length}</p>
            </div>
         </div>
         <div className="glass-card p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-success/20 border border-success/20 flex items-center justify-center text-success">
               <PackageCheck size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black text-muted uppercase tracking-widest">Đã xác nhận thanh toán</p>
               <p className="text-2xl font-display font-black text-white">{activeShipments.filter(s => s.status === 'PAID').length}</p>
            </div>
         </div>
         <div className="glass-card p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-info/20 border border-info/20 flex items-center justify-center text-info">
               <CreditCard size={24} />
            </div>
            <div>
               <p className="text-[10px] font-black text-muted uppercase tracking-widest">Commission Payout</p>
               <p className="text-2xl font-display font-black text-white">PENDING</p>
            </div>
         </div>
      </div>
    </div>
  );
}
