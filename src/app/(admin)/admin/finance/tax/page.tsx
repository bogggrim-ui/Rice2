import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { FileText, Download, TrendingDown, Users } from "lucide-react";

export default async function TaxDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const taxRequests = await prisma.payoutRequest.findMany({
    where: { taxAmount: { gt: 0 } },
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  const totalWithheld = taxRequests.reduce((acc: number, curr: any) => acc + Number(curr.taxAmount), 0);
  const totalVolume = taxRequests.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-black mb-2">Báo cáo Thuế TNCN (10%)</h1>
          <p className="text-slate-500">Quản lý các khoản khấu trừ thuế từ đối tác có thu nhập &gt; 2 triệu VNĐ</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:scale-105 transition-all">
          <Download size={18} />
          Xuất báo cáo (CSV)
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-[2rem] border border-red-100 dark:border-red-900/30">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-red-500 text-white rounded-2xl flex items-center justify-center">
              <TrendingDown size={24} />
            </div>
            <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Đã khấu trừ</span>
          </div>
          <div className="text-3xl font-black text-red-600 truncate">{totalWithheld.toLocaleString()}đ</div>
          <p className="text-xs text-red-500/60 mt-2 font-medium">Tổng thuế giữ lại từ {taxRequests.length} lệnh</p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-2xl flex items-center justify-center">
              <FileText size={24} />
            </div>
          </div>
          <div className="text-3xl font-black">{totalVolume.toLocaleString()}đ</div>
          <p className="text-xs text-slate-400 mt-2 font-medium">Tổng tiền rút thuộc diện đóng thuế</p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-2xl flex items-center justify-center">
              <Users size={24} />
            </div>
          </div>
          <div className="text-3xl font-black">{taxRequests.length}</div>
          <p className="text-xs text-slate-400 mt-2 font-medium">Số lượng đối tác đạt ngưỡng đóng thuế</p>
        </div>
      </div>

      {/* Details Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Thời gian</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Đối tác</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Số tiền rút</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-red-500">Thuế TNCN (10%)</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Thực nhận</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {taxRequests.map((req: any) => (
              <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-4">
                   <div className="text-sm font-bold">{new Date(req.createdAt).toLocaleDateString()}</div>
                   <div className="text-[10px] text-slate-400">{new Date(req.createdAt).toLocaleTimeString()}</div>
                </td>
                <td className="px-6 py-4">
                   <div className="text-sm font-bold">{req.user.name}</div>
                   <div className="text-[10px] text-slate-400">CCCD: {req.user.kycIdNumber || "Chưa cập nhật"}</div>
                </td>
                <td className="px-6 py-4 text-sm font-bold">{Number(req.amount).toLocaleString()}đ</td>
                <td className="px-6 py-4 text-sm font-black text-red-500">-{Number(req.taxAmount).toLocaleString()}đ</td>
                <td className="px-6 py-4 text-sm font-bold text-blue-600">{Number(req.netAmount).toLocaleString()}đ</td>
              </tr>
            ))}
            {taxRequests.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center">
                   <p className="text-slate-400 italic text-sm">Chưa có dữ liệu thuế phát sinh.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
