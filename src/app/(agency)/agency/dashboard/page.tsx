import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { Package, CreditCard, TrendingUp, AlertCircle, ShoppingCart } from "lucide-react";
import Link from "next/link";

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
    <div className="p-8 max-w-7xl mx-auto space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black mb-2 tracking-tighter">Đại lý {user.name}</h1>
          <p className="text-slate-500 font-medium">Báo cáo kho hàng và hạn mức tín dụng công nợ</p>
        </div>
        <Link href="/(agency)/inventory/replenish" className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-xl shadow-blue-500/20 active:scale-95">
          <ShoppingCart size={18} />
          Nhập thêm gạo
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Credit Card */}
        <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-12">
              <CreditCard className="text-blue-500" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Hạn mức tín dụng</span>
            </div>
            <div className="space-y-1">
              <p className="text-xs opacity-60">Dư nợ hiện tại</p>
              <h2 className="text-4xl font-black">{Number(user.currentDebt).toLocaleString()}đ</h2>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/10 space-y-4">
              <div className="flex justify-between text-xs">
                <span className="opacity-60">Khả dụng:</span>
                <span className="font-bold text-blue-400">{availableCredit.toLocaleString()}đ</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div 
                   className={`h-full transition-all ${creditUsagePercent > 80 ? 'bg-red-500' : 'bg-blue-500'}`} 
                   style={{ width: `${creditUsagePercent}%` }}
                ></div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        {/* Stock Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-[2.5rem] flex flex-col justify-between">
           <div className="flex justify-between items-center mb-8">
              <Package className="text-orange-500" />
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-slate-400">Tồn kho hiện tại</p>
                <p className="text-3xl font-black">{totalStock.toLocaleString()} bao</p>
              </div>
           </div>
           
           <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <TrendingUp size={14} className="text-green-500" />
                <span>Nhu cầu dự kiến: +50 bao/tuần</span>
              </div>
              {totalStock < 20 && (
                <div className="flex items-center gap-2 text-xs text-orange-500 font-bold bg-orange-50 dark:bg-orange-950 p-2 rounded-lg">
                  <AlertCircle size={14} />
                  Sắp hết hàng! Hãy nhập thêm.
                </div>
              )}
           </div>
        </div>

        {/* Quick Stats Card */}
        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-8 rounded-[2.5rem] space-y-6">
           <h3 className="font-bold text-blue-800 dark:text-blue-300">Hoạt động trong ngày</h3>
           <div className="space-y-4">
              <div className="flex justify-between items-center">
                 <span className="text-sm font-medium text-blue-700/60">Đơn hàng đã xuất:</span>
                 <span className="font-black text-blue-800">12</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-sm font-medium text-blue-700/60">Doanh thu tạm tính:</span>
                 <span className="font-black text-blue-800">4.8M</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-sm font-medium text-blue-700/60">Gạo xuất kho:</span>
                 <span className="font-black text-blue-800">240 kg</span>
              </div>
           </div>
        </div>
      </div>

      {/* Detailed Stock Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
           <h3 className="font-black">Chi tiết tồn kho tại {agencyWarehouse?.name || "Chi nhánh"}</h3>
           <Link href="/(agency)/inventory" className="text-xs font-bold text-blue-500 hover:underline">Xem tất cả</Link>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400">Sản phẩm</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400">Số lượng hiện có</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400">Giá trị tồn kho</th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase text-slate-400 text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {agencyWarehouse?.batches.map(batch => (
              <tr key={batch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-6 py-4">
                  <div className="font-bold text-sm">{batch.product.name}</div>
                  <div className="text-[10px] text-slate-500">Mã lô: {batch.batchCode}</div>
                </td>
                <td className="px-6 py-4 font-black">{batch.quantity} bao</td>
                <td className="px-6 py-4 font-bold text-slate-500">{(Number(batch.product.basePrice) * batch.quantity).toLocaleString()}đ</td>
                <td className="px-6 py-4 text-right">
                  <span className={`text-[10px] font-black px-2 py-1 rounded-md ${batch.quantity > 50 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {batch.quantity > 50 ? 'ĐỦ HÀNG' : 'ÍT HÀNG'}
                  </span>
                </td>
              </tr>
            ))}
            {(!agencyWarehouse || agencyWarehouse.batches.length === 0) && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Kho hàng đang trống.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
