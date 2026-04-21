import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { 
  Package, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  ShoppingCart,
  ArrowRight,
  Zap,
  Activity
} from "lucide-react";
import Link from "next/link";
import React from "react";

export default async function AgencyDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "AGENCY" && session?.user?.role !== "ADMIN") redirect("/login");

  const userId = session.user.id!;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user) redirect("/login");

  const agencyWarehouse = await prisma.warehouse.findFirst({
    where: { agencyId: userId },
    include: { batches: { include: { product: true } } }
  });

  const totalStock = agencyWarehouse?.batches.reduce((acc, curr) => acc + curr.quantity, 0) || 0;
  const availableCredit = Number(user.creditLimit) - Number(user.currentDebt);
  const creditUsagePercent = Number(user.creditLimit) > 0 ? (Number(user.currentDebt) / Number(user.creditLimit)) * 100 : 0;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tighter">
            Kho hàng <span className="text-accent text-glow-gold">{user.name}</span>
          </h1>
          <p className="text-muted font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-accent" /> Báo cáo vận hành kho và đối soát công nợ thực tế.
          </p>
        </div>
        
        <Link href="/inventory/replenish" className="group relative px-8 py-4 bg-accent text-bg-primary rounded-2xl font-bold flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_-5px_rgba(255,215,0,0.4)]">
          <ShoppingCart size={20} />
          <span className="font-display uppercase tracking-wider text-xs">Nhập thêm gạo</span>
          <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Premium Credit Line Visualizer */}
        <div className="glass-card p-1 bg-gradient-to-br from-accent/20 to-transparent">
          <div className="bg-bg-secondary/40 backdrop-blur-3xl p-8 rounded-[2.5rem] h-full relative overflow-hidden flex flex-col justify-between">
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-10">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-accent">
                   <CreditCard size={24} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/60">Premium Credit Line</span>
              </div>
              
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Dư nợ hiện tại</p>
                <h2 className="text-4xl font-display font-black text-white text-glow-gold">
                  {Number(user.currentDebt).toLocaleString()}đ
                </h2>
              </div>
            </div>

            <div className="relative z-10 pt-8 mt-10 border-t border-white/5 space-y-5">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                   <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Khả dụng</p>
                   <p className="text-lg font-bold text-success">{availableCredit.toLocaleString()}đ</p>
                </div>
                <div className="text-right space-y-1">
                   <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Sử dụng</p>
                   <p className="text-sm font-black text-white">{creditUsagePercent.toFixed(1)}%</p>
                </div>
              </div>
              
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                <div 
                   className={`h-full transition-all duration-1000 ${creditUsagePercent > 80 ? 'bg-error shadow-[0_0_10px_theme(colors.error)]' : 'bg-accent shadow-[0_0_10px_theme(colors.accent)]'}`} 
                   style={{ width: `${creditUsagePercent}%` }}
                />
              </div>
            </div>
            
            {/* Background Glow */}
            <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-accent/5 rounded-full blur-[80px]" />
          </div>
        </div>

        {/* Stock Status Card */}
        <div className="glass-card p-1 bg-gradient-to-br from-white/5 to-transparent">
          <div className="bg-bg-secondary/40 backdrop-blur-3xl p-8 rounded-[2.5rem] h-full flex flex-col justify-between">
             <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-info">
                   <Package size={24} />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-muted tracking-widest mb-1">Tồn kho tổng quát</p>
                  <p className="text-4xl font-display font-black text-white">{totalStock.toLocaleString()} <span className="text-xs text-muted uppercase font-body font-bold italic">bao</span></p>
                </div>
             </div>
             
             <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 transition-all hover:bg-white/10">
                  <TrendingUp size={16} className="text-success" />
                  <p className="text-xs font-medium text-white/70">Dự báo tiêu thụ: <span className="text-white font-bold">+50 bao/tuần</span></p>
                </div>
                
                {totalStock < 20 ? (
                  <div className="flex items-center gap-3 p-4 bg-error/10 rounded-2xl border border-error/20 animate-pulse">
                    <AlertCircle size={16} className="text-error" />
                    <p className="text-xs font-black text-error uppercase tracking-wider">Cảnh báo: Sắp hết gạo!</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 bg-success/10 rounded-2xl border border-success/20">
                    <Zap size={16} className="text-success" />
                    <p className="text-xs font-black text-success uppercase tracking-wider">Mức tồn kho: Ổn định</p>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Action & Stats Sidebar */}
        <div className="glass-card p-8 bg-gradient-to-b from-white/[0.05] to-transparent space-y-8">
           <h3 className="text-xl font-display font-bold text-white flex items-center gap-3">
              <Activity className="w-5 h-5 text-accent" /> Hoạt động gần đây
           </h3>
           
           <div className="space-y-6">
              {[
                { label: "Đơn hàng đã xuất", value: 12, sub: "Hôm nay" },
                { label: "Doanh thu tạm tính", value: "4.8M", sub: "VND", color: "accent" },
                { label: "Gạo đã rời kho", value: "240kg", sub: "Logistics" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center group cursor-default">
                  <span className="text-xs font-bold text-muted group-hover:text-white transition-colors uppercase tracking-widest">{item.label}</span>
                  <div className="text-right">
                    <p className={`text-xl font-display font-black ${item.color === 'accent' ? 'text-accent' : 'text-white'}`}>{item.value}</p>
                    <p className="text-[10px] text-muted font-bold uppercase">{item.sub}</p>
                  </div>
                </div>
              ))}
           </div>

           <div className="pt-4">
              <button className="w-full p-4 glass-card border-white/10 text-xs font-black text-white hover:bg-white/10 transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                 Chi tiết báo cáo
                 <ArrowRight size={14} />
              </button>
           </div>
        </div>
      </div>

      {/* Detailed Stock Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
           <h3 className="text-xl font-display font-bold text-white flex items-center gap-3">
              <Package size={20} className="text-accent" /> 
              Chi tiết tại {agencyWarehouse?.name || "Chi nhánh"}
           </h3>
           <Link href="/inventory" className="text-[10px] font-bold text-accent uppercase tracking-[0.2em] hover:underline hover:underline-offset-4">Tất cả kho hàng</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5">
                <th className="px-8 py-4 text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Sản phẩm / Mã lô</th>
                <th className="px-8 py-4 text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Khối lượng</th>
                <th className="px-8 py-4 text-[10px] font-bold text-muted uppercase tracking-[0.2em]">Giá trị dự kiến</th>
                <th className="px-8 py-4 text-[10px] font-bold text-muted uppercase tracking-[0.2em] text-right">Trình trạng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-body">
              {agencyWarehouse?.batches.map(batch => (
                <tr key={batch.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-8 py-6">
                    <div className="font-bold text-white group-hover:text-accent transition-colors">{batch.product.name}</div>
                    <div className="text-[10px] text-muted font-medium mt-1 uppercase tracking-widest">ID: {batch.batchCode}</div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-lg font-black text-white">{batch.quantity}</span>
                    <span className="text-xs text-muted ml-1 font-bold uppercase tracking-tighter">bao</span>
                  </td>
                  <td className="px-8 py-6">
                    <span className="font-bold text-white">{(Number(batch.product.basePrice) * batch.quantity).toLocaleString()}₫</span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border ${
                      batch.quantity > 50 
                      ? 'bg-success/10 border-success/20 text-success' 
                      : 'bg-error/10 border-error/20 text-error animate-pulse'
                    }`}>
                      {batch.quantity > 50 ? 'DỒI DÀO' : 'HẠN CHẾ'}
                    </span>
                  </td>
                </tr>
              ))}
              {(!agencyWarehouse || agencyWarehouse.batches.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-muted italic font-medium">Kho hàng hiện tại chưa có dữ liệu lô hàng.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
