import { prisma } from "@/infrastructure/database/client";
import { approvePayoutAction, rejectPayoutAction } from "@/app/actions/finance";

export default async function AdminPayoutsPage() {
  // Find pending payout requests
  const pendingPayouts = await prisma.payoutRequest.findMany({
    where: { status: "PENDING" },
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="payout-container">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black">Yêu cầu Rút tiền</h1>
          <p className="text-slate-500">Duyệt các yêu cầu hoa hồng từ Đối tác & Đại lý</p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold">
          {pendingPayouts.length} Yêu cầu chờ xử lý
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {pendingPayouts.length === 0 ? (
          <div className="p-20 text-center text-slate-400 font-medium italic">
            Mọi yêu cầu đã được xử lý sạch sẽ.
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <th className="p-6 text-xs font-bold text-slate-400 uppercase">Đối tác</th>
                <th className="p-6 text-xs font-bold text-slate-400 uppercase">Thông tin Ngân hàng</th>
                <th className="p-6 text-xs font-bold text-slate-400 uppercase">Số tiền</th>
                <th className="p-6 text-xs font-bold text-slate-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {pendingPayouts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="p-6">
                    <div className="font-bold">{p.user.name}</div>
                    <div className="text-[10px] text-blue-500 font-black uppercase tracking-tighter mt-1">{p.user.role}</div>
                  </td>
                  <td className="p-6">
                    <div className="text-sm font-medium">{p.user.bankName || "Chưa cập nhật"}</div>
                    <div className="text-xs text-slate-400">{p.user.bankAccountNumber}</div>
                  </td>
                  <td className="p-6 font-black text-emerald-600 text-lg">
                    {Number(p.amount).toLocaleString()}đ
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex justify-end gap-2">
                       <form action={async () => { "use server"; await rejectPayoutAction(p.id, "Thông tin không hợp lệ"); }}>
                          <button className="px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors">Từ chối</button>
                       </form>
                       <form action={async () => { "use server"; await approvePayoutAction(p.id); }}>
                          <button className="px-5 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-slate-200 dark:shadow-none">
                            Duyệt chi
                          </button>
                       </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
