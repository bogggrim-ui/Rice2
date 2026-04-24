import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { ShoppingBag, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ReplenishForm } from "@/components/marketplace/ReplenishForm";

export default async function ReplenishPage() {
  const session = await auth();
  if (session?.user?.role !== "AGENCY") redirect("/login");

  const products = await prisma.product.findMany({
    where: { isActive: true }
  });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  const availableCredit = Number(user?.creditLimit || 0) - Number(user?.currentDebt || 0);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <Link href="/(agency)/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold text-xs transition-colors">
        <ChevronLeft size={16} />
        Quay lại Dashboard
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black mb-2 tracking-tighter">Nhập thóc gạo về kho</h1>
          <p className="text-slate-500 font-medium">Sử dụng hạn mức tín dụng để mua hàng từ Tổng kho</p>
        </div>
        
        <div className="bg-slate-900 text-white px-6 py-4 rounded-2xl">
          <label className="text-[10px] font-black uppercase opacity-60 block mb-1">Tín dụng khả dụng</label>
          <span className="text-xl font-black text-blue-400">{availableCredit.toLocaleString()}đ</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 hover:shadow-xl hover:shadow-slate-200/20 transition-all group">
             <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center overflow-hidden">
                <ShoppingBag size={40} className="text-slate-300 group-hover:scale-110 transition-transform" />
             </div>
             <div>
                <h3 className="font-bold text-lg">{product.name}</h3>
                <p className="text-xs text-slate-400">{Number(product.weightKg)}kg/bao • Hạt dài</p>
             </div>
             <div className="flex justify-between items-end">
                <span className="text-blue-600 font-black text-lg">{Number(product.basePrice).toLocaleString()}đ</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Per unit</span>
             </div>
             
             {/* Client Form Component */}
             <ReplenishForm productId={product.id} availableCredit={availableCredit} pricePerUnit={Number(product.basePrice)} />
          </div>
        ))}

        {products.length === 0 && (
          <div className="col-span-3 py-20 text-center bg-slate-50 dark:bg-slate-900 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
             <p className="text-slate-400">Hiện tại Tổng kho chưa có sản phẩm nào sẵn sàng.</p>
          </div>
        )}
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-3xl border border-blue-100 dark:border-blue-900/30">
        <h4 className="font-bold text-blue-800 dark:text-blue-300 text-sm mb-2">Lưu ý nhập hàng</h4>
        <ul className="text-xs text-blue-800/60 dark:text-blue-300/40 space-y-2 list-disc pl-4">
          <li>Đơn hàng sẽ được khấu trừ trực tiếp vào hạn mức tín dụng (Credit) của đại lý.</li>
          <li>Đại lý cần thanh toán dư nợ định kỳ vào cuối tháng để được khôi phục hạn mức.</li>
          <li>Thời gian vận chuyển dự kiến từ 1-3 ngày làm việc.</li>
        </ul>
      </div>
    </div>
  );
}

export const runtime = 'edge';
