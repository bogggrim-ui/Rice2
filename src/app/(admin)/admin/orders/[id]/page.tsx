import { OrderService } from "@/application/use-cases/OrderService";
import { VietQRService } from "@/application/services/VietQRService";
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
  Truck
} from "lucide-react";
import Link from "next/link";

const orderService = new OrderService();
const vietQrService = new VietQRService();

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
    <div className="space-y-12 animate-in fade-in-0 slide-in-from-bottom-8 duration-1000 pb-20">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
        <div className="flex items-center gap-6">
          <Link 
            href="/admin/shipments" 
            className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 hover:border-accent/40 transition-all group lg:-ml-2"
          >
            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div className="space-y-1.5">
             <div className="flex items-center gap-2 text-muted">
                <Hash size={12} className="text-secondary" />
                <span className="text-[10px] font-black uppercase tracking-[0.25em]">Transaction Identifier</span>
             </div>
             <div className="flex items-center gap-4">
                <h1 className="text-4xl font-display font-black text-white tracking-tight leading-none">
                  {order.orderNumber}
                </h1>
                <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 shadow-lg ${
                  order.status === 'PAID' 
                    ? 'bg-success/20 text-success border-success/30 shadow-success/10' 
                    : 'bg-accent/20 text-accent border-accent/30 shadow-accent/10'
                }`}>
                  {order.status === 'PAID' ? 'Settled' : 'Unprocessed'}
                </div>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
           <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary">
                 <Calendar size={20} />
              </div>
              <div>
                 <p className="text-[10px] font-black text-muted uppercase tracking-widest leading-none mb-1">Created Date</p>
                 <p className="text-sm font-bold text-white">{order.createdAt.toLocaleDateString("vi-VN", { day: '2-digit', month: 'long', year: 'numeric' })}</p>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Central Intelligence Area */}
        <div className="xl:col-span-8 space-y-8">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="glass-card p-6 border-t-2 border-t-info">
                <div className="flex items-center justify-between mb-4">
                   <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center text-info">
                      <TrendingUp size={20} />
                   </div>
                   <span className="text-[10px] font-black text-muted uppercase tracking-widest">Total Value</span>
                </div>
                <p className="text-3xl font-display font-black text-white tracking-tight">
                   {Number(order.finalAmount).toLocaleString()}
                   <span className="text-sm ml-1 text-muted font-sans font-bold">₫</span>
                </p>
             </div>

             <div className="glass-card p-6 border-t-2 border-t-accent">
                <div className="flex items-center justify-between mb-4">
                   <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                      <Package size={20} />
                   </div>
                   <span className="text-[10px] font-black text-muted uppercase tracking-widest">Quantities</span>
                </div>
                <p className="text-3xl font-display font-black text-white tracking-tight">
                   {order.items.reduce((sum, i) => sum + i.quantity, 0)}
                   <span className="text-sm ml-1 text-muted font-sans font-bold">Units</span>
                </p>
             </div>

             <div className="glass-card p-6 border-t-2 border-t-secondary">
                <div className="flex items-center justify-between mb-4">
                   <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                      <Activity size={20} />
                   </div>
                   <span className="text-[10px] font-black text-muted uppercase tracking-widest">Commission</span>
                </div>
                <p className="text-3xl font-display font-black text-white tracking-tight">
                   {order.commissions.reduce((sum, c) => sum + Number(c.amount), 0).toLocaleString()}
                   <span className="text-sm ml-1 text-muted font-sans font-bold">₫</span>
                </p>
             </div>
          </div>

          {/* Ledger Section */}
          <div className="glass-card overflow-hidden">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
               <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-accent shadow-inner">
                     <FileText size={24} />
                  </div>
                  <div>
                     <h3 className="font-display font-black text-white uppercase tracking-wider text-sm">Purchase Ledger</h3>
                     <p className="text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Detailed breakdown of transaction</p>
                  </div>
               </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full min-w-full border-collapse">
                <thead>
                  <tr className="bg-white/[0.02]">
                    <th className="px-8 py-5 text-left text-[10px] font-black text-muted uppercase tracking-[0.25em]">Line Item / Product</th>
                    <th className="px-8 py-5 text-center text-[10px] font-black text-muted uppercase tracking-[0.25em]">Vol.</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-muted uppercase tracking-[0.25em]">Unit Price</th>
                    <th className="px-8 py-5 text-right text-[10px] font-black text-muted uppercase tracking-[0.25em]">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {order.items.map(item => (
                    <tr key={item.id} className="hover:bg-white/[0.03] transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover:text-accent group-hover:border-accent/40 transition-all">
                              <Package size={20} />
                           </div>
                           <div>
                              <p className="font-bold text-white text-lg group-hover:translate-x-1 transition-transform">{item.product.name}</p>
                              <p className="text-[10px] font-black text-muted uppercase tracking-widest">{item.product.sku}</p>
                           </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                         <span className="px-3 py-1 bg-white/5 rounded-lg font-black text-white/80 group-hover:bg-white/10 transition-colors">{item.quantity}</span>
                      </td>
                      <td className="px-8 py-6 text-right font-medium text-white/60 font-mono">{Number(item.unitPrice).toLocaleString()}₫</td>
                      <td className="px-8 py-6 text-right font-display font-black text-white text-lg tracking-tight">{Number(item.totalPrice).toLocaleString()}₫</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-8 bg-white/[0.03] flex justify-end">
               <div className="w-full md:w-80 space-y-4">
                  <div className="flex justify-between items-center text-muted">
                     <span className="text-[10px] font-black uppercase tracking-widest">Gross Inventory Subtotal</span>
                     <span className="font-bold text-white/60">{Number(order.finalAmount).toLocaleString()}₫</span>
                  </div>
                  <div className="flex justify-between items-center text-muted">
                     <span className="text-[10px] font-black uppercase tracking-widest">Operational Fees</span>
                     <span className="font-bold text-white/60">0₫</span>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                     <span className="text-[10px] font-black uppercase tracking-widest text-accent">Adjusted Total</span>
                     <span className="text-3xl font-display font-black text-accent tracking-tighter leading-none">
                        {Number(order.finalAmount).toLocaleString()}
                        <span className="text-xs ml-1 text-muted">₫</span>
                     </span>
                  </div>
               </div>
            </div>
          </div>

          {/* Infrastructure & Logistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                   <Truck className="text-accent" size={18} />
                   <h3 className="font-display font-black text-white uppercase tracking-widest text-xs">Logistic Protocol</h3>
                </div>
                <div className="p-8 space-y-6">
                   <div className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/5">
                      <div className="flex items-start gap-4">
                         <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent overflow-hidden shrink-0">
                            <User size={20} />
                         </div>
                         <div className="space-y-1">
                            <label className="text-[9px] font-black text-muted uppercase tracking-[0.2em] block">Recipient Identity</label>
                            <p className="font-black text-white text-lg leading-tight uppercase">{order.recipientName || order.user.name}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                         <div className="w-10 h-10 rounded-full bg-info/20 flex items-center justify-center text-info shrink-0">
                            <CreditCard size={20} />
                         </div>
                         <div>
                            <label className="text-[9px] font-black text-muted uppercase tracking-[0.2em] block">Contact Link</label>
                            <p className="font-bold text-white">{order.recipientPhone || "Encrypted/Missing"}</p>
                         </div>
                      </div>
                   </div>

                   <div className="relative group">
                      <div className="absolute inset-0 bg-accent/5 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative bg-bg-primary border border-white/5 p-6 rounded-2xl space-y-3">
                         <div className="flex items-center gap-2 text-muted">
                            <MapPin size={14} className="text-accent" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Geographical Coordinate Terminal</span>
                         </div>
                         <p className="text-sm font-medium text-white/80 leading-relaxed italic border-l-2 border-accent/40 pl-4 py-1">
                            {order.shippingAddress || "N/A - Standard Pickup Protocol"}
                         </p>
                      </div>
                   </div>
                </div>
             </div>

             <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                   <Activity className="text-info" size={18} />
                   <h3 className="font-display font-black text-white uppercase tracking-widest text-xs">Revenue Distribution</h3>
                </div>
                <div className="p-8 space-y-4">
                   {order.commissions.length === 0 ? (
                     <div className="h-40 flex flex-col items-center justify-center bg-white/5 rounded-2xl text-center border-2 border-dashed border-white/5 border-spacing-4">
                        <Activity className="text-muted mb-2 opacity-20" size={32} />
                        <p className="text-[10px] font-black text-muted uppercase tracking-widest">Zero Distribution Metrics</p>
                     </div>
                   ) : (
                     <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                       {order.commissions.map(c => (
                         <div key={c.userId} className="glass-card p-4 flex justify-between items-center group/card hover:bg-white/5 transition-all">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-info overflow-hidden relative group">
                                  <div className="absolute inset-0 bg-info/20 opacity-0 group-hover/card:opacity-100 transition-opacity" />
                                  <span className="text-sm font-display font-black uppercase relative z-10">{c.user.name.slice(0, 2)}</span>
                               </div>
                               <div>
                                  <p className="text-sm font-bold text-white group-hover/card:text-info transition-colors leading-none mb-1">{c.user.name}</p>
                                  <div className="flex items-center gap-2">
                                     <span className="text-[8px] font-black px-1.5 py-0.5 bg-black/40 text-muted border border-white/5 rounded uppercase tracking-tighter">{c.type}</span>
                                  </div>
                               </div>
                            </div>
                            <div className="text-right">
                               <p className="font-display font-black text-success tracking-tight">+{Number(c.amount).toLocaleString()}₫</p>
                            </div>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
             </div>
          </div>
        </div>

        {/* Tactical Support Area (Sidebar) */}
        <div className="xl:col-span-4 space-y-8">
           {/* Financial Terminal */}
           <div className="glass-card overflow-hidden border-t-4 border-t-accent shadow-[0_0_80px_-20px_rgba(255,215,0,0.15)] relative">
              <div className="p-6 bg-accent/5 border-b border-white/5 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <CreditCard className="text-accent" size={18} />
                    <h3 className="font-display font-black text-white uppercase tracking-wider text-xs">Payment Protocol</h3>
                 </div>
                 <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-[10px] font-black text-accent uppercase tracking-widest">Active</span>
                 </div>
              </div>
              
              <div className="p-10 flex flex-col items-center">
                {order.status === "DRAFT" || order.status === "PENDING_PAYMENT" ? (
                  <div className="w-full space-y-10">
                    <div className="flex flex-col items-center gap-6 text-center">
                       <div className="relative group/qr">
                          <div className="absolute inset-0 bg-accent/30 blur-3xl opacity-0 group-hover/qr:opacity-100 transition-all duration-700" />
                          <div className="relative w-56 h-56 bg-white p-4 rounded-[2.5rem] shadow-2xl transition-transform duration-500 group-hover/qr:scale-[1.03] group-hover/qr:rotate-2">
                             <img src={qrUrl} alt="VietQR" className="w-full h-full object-contain" />
                             <div className="absolute -bottom-2 right-4 bg-bg-primary p-2.5 px-6 rounded-2xl border border-white/10 shadow-2xl">
                                <QrCode size={24} className="text-accent" />
                             </div>
                          </div>
                       </div>
                       <div className="space-y-2 pt-4">
                          <h4 className="font-display font-black text-white text-3xl tracking-tighter">Liquid Hub</h4>
                          <p className="text-[10px] font-black text-muted uppercase tracking-[0.4em] px-4 py-1.5 bg-white/5 rounded-full border border-white/10">Standard Liquidity Pool</p>
                       </div>
                    </div>

                    <div className="bg-bg-primary/80 backdrop-blur-md rounded-3xl p-8 border border-white/10 space-y-6 relative overflow-hidden group">
                       <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-50" />
                       <div className="relative space-y-6">
                          <div className="flex justify-between items-end border-b border-white/5 pb-4">
                             <span className="text-[10px] font-black text-muted uppercase tracking-widest">Net Settlement</span>
                             <span className="text-2xl font-display font-black text-accent tracking-tighter">{Number(order.finalAmount).toLocaleString()}₫</span>
                          </div>
                          <div className="flex justify-between items-center">
                             <span className="text-[10px] font-black text-muted uppercase tracking-widest">Protocol Ref</span>
                             <span className="text-[10px] font-black text-info uppercase tracking-[0.25em] bg-info/10 px-3 py-1 rounded-lg border border-info/20 shadow-lg shadow-info/10">{order.orderNumber}</span>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-6 pt-6 relative">
                       <div className="flex items-center gap-3 text-info">
                          <div className="w-8 h-8 rounded-xl bg-info/10 flex items-center justify-center">
                             <ShieldCheck size={18} />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.25em]">Security Verification Required</span>
                       </div>
                       
                       <form action={confirmPaymentAction} className="space-y-4">
                         <input type="hidden" name="orderId" value={order.id} />
                         <div className="relative group">
                            <div className="absolute inset-0 bg-white/5 blur-md opacity-20" />
                            <div className="relative">
                               <FileText className="absolute left-6 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-accent transition-colors" size={20} />
                               <input 
                                 name="referenceCode" 
                                 placeholder="Mã giao dịch xác thực..." 
                                 className="w-full bg-white/5 border border-white/10 text-white pl-16 pr-6 py-5 rounded-2xl focus:outline-none focus:border-accent focus:bg-white/[0.08] transition-all text-sm font-bold tracking-wider uppercase placeholder:normal-case shadow-inner"
                                 required 
                               />
                            </div>
                         </div>
                         <button type="submit" className="w-full py-6 bg-info text-white font-display font-black rounded-3xl hover:shadow-[0_0_60px_-10px_rgba(59,130,246,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-xs">
                           <CheckCircle2 size={24} className="animate-pulse" />
                           Finalize Settlement
                         </button>
                       </form>
                    </div>
                  </div>
                ) : (
                  <div className="w-full py-16 flex flex-col items-center text-center space-y-10 relative">
                    <div className="relative">
                       <div className="absolute inset-0 bg-success/20 blur-[50px] animate-pulse rounded-full" />
                       <div className="relative w-32 h-32 rounded-full bg-success/15 border border-success/30 flex items-center justify-center text-success shadow-[0_0_60px_-10px_rgba(34,197,94,0.4)]">
                          <CheckCircle2 size={64} strokeWidth={2.5} className="drop-shadow-lg" />
                       </div>
                    </div>
                    <div className="space-y-4">
                       <h3 className="text-4xl font-display font-black text-white uppercase tracking-tighter leading-none">Verified</h3>
                       <p className="text-muted text-sm font-medium leading-relaxed max-w-[240px] mx-auto italic">Protocol settled. Transaction immutable and recorded on the ledger terminal.</p>
                    </div>
                    
                    <div className="w-full grid grid-cols-1 gap-4 pt-4">
                       <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-3xl flex justify-between items-center group transition-all hover:bg-white/[0.08]">
                          <div className="text-left">
                             <label className="text-[9px] font-black text-muted uppercase tracking-widest block mb-1">Authorization Code</label>
                             <span className="text-sm font-black text-white group-hover:text-success transition-colors">{order.payments[0]?.referenceCode || "SYSTEM_OK"}</span>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center text-success border border-success/20">
                             <ShieldCheck size={20} />
                          </div>
                       </div>
                       <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex justify-between items-center group transition-all hover:bg-white/[0.08]">
                          <div className="text-left">
                             <label className="text-[9px] font-black text-muted uppercase tracking-widest block mb-1">Time of Settlement</label>
                             <span className="text-sm font-black text-white">{order.payments[0]?.paidAt?.toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-muted/10 flex items-center justify-center text-muted border border-white/5">
                             <Clock size={20} />
                          </div>
                       </div>
                    </div>

                    <div className="absolute top-8 left-0 right-0 pointer-events-none overflow-hidden h-full">
                       {/* Abstract particles / lines overlay could go here */}
                    </div>
                  </div>
                )}
              </div>
           </div>

           {/* Pulse Timeline - Unified Activity */}
           <div className="glass-card p-10 bg-gradient-to-br from-white/[0.03] to-transparent relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <Activity size={100} className="text-white" />
              </div>
              <div className="flex items-center gap-3 text-muted mb-10">
                 <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                    <Clock size={16} />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-[0.3em]">Temporal Pulse Flow</span>
              </div>
              
              <div className="space-y-12 relative px-2">
                 <div className="absolute left-[20px] top-6 bottom-6 w-px bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.1)]" />
                 
                 <div className="flex items-start gap-8 relative group/step hover:scale-[1.02] transition-transform origin-left">
                    <div className="w-10 h-10 rounded-2xl bg-bg-primary border-2 border-white/10 flex items-center justify-center relative z-10 shadow-2xl group-hover/step:border-accent group-hover/step:shadow-accent/40 transition-all duration-500">
                       <div className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_10px_#FFD700]" />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1 leading-none">Initialization</p>
                       <p className="text-lg font-black text-white group-hover/step:text-accent transition-colors">Manifest Generated</p>
                       <p className="text-[10px] font-bold text-muted border-l border-white/10 pl-3 mt-2">{order.createdAt.toLocaleString("vi-VN")}</p>
                    </div>
                 </div>

                 {order.status === 'PAID' && (
                    <div className="flex items-start gap-8 relative group/step hover:scale-[1.02] transition-transform origin-left animate-in fade-in fill-mode-both duration-1000 delay-200">
                      <div className="w-10 h-10 rounded-2xl bg-bg-primary border-2 border-white/10 flex items-center justify-center relative z-10 shadow-2xl group-hover/step:border-success group-hover/step:shadow-success/40 transition-all duration-500">
                         <div className="w-2.5 h-2.5 rounded-full bg-success shadow-[0_0_15px_#22C55E]" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1 leading-none">Settlement Protocol</p>
                         <p className="text-lg font-black text-white group-hover/step:text-success transition-colors">Liquid Assets Finalized</p>
                         <p className="text-[10px] font-bold text-muted border-l border-white/10 pl-3 mt-2">{order.payments[0]?.paidAt?.toLocaleString("vi-VN")}</p>
                      </div>
                    </div>
                 )}

                 {/* Future Predicted Steps - Aesthetic Ghost Steps */}
                 <div className="flex items-start gap-8 relative group/step opacity-30 cursor-help">
                    <div className="w-10 h-10 rounded-2xl bg-bg-primary/50 border-2 border-white/5 flex items-center justify-center relative z-10">
                       <div className="w-2.5 h-2.5 rounded-full bg-muted/20" />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-1 leading-none">Logistics Phase</p>
                       <p className="text-lg font-black text-muted">Outbound Transit</p>
                       <p className="text-[10px] font-bold text-white/5 border-l border-white/5 pl-3 mt-2 italic flex items-center gap-2">
                          <Clock size={10} />
                          Awaiting Dispatch Trigger
                       </p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
