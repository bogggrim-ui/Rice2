import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { Settings, Percent, Wallet, Bell, ShieldCheck } from "lucide-react";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  return (
    <div className="settings-container p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
           <Settings className="text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black">Cấu hình Hệ thống</h1>
          <p className="text-slate-500">Quản lý các thông số vận hành và chính sách kinh doanh</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Commission Config */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
           <div className="flex items-center gap-3 mb-8">
              <Percent className="text-blue-500" />
              <h3 className="font-bold text-lg">Chính sách Hoa hồng</h3>
           </div>
           
           <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Cấp F1 (Trực tiếp)</label>
                <div className="flex items-center gap-3 mt-2">
                  <input type="number" defaultValue={10} className="w-24 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-bold" />
                  <span className="font-bold text-slate-400">%</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Cấp F2 (Gián tiếp)</label>
                <div className="flex items-center gap-3 mt-2">
                  <input type="number" defaultValue={5} className="w-24 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-bold" />
                  <span className="font-bold text-slate-400">%</span>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase">Cấp F3</label>
                <div className="flex items-center gap-3 mt-2">
                  <input type="number" defaultValue={2} className="w-24 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-bold" />
                  <span className="font-bold text-slate-400">%</span>
                </div>
              </div>
           </div>

           <button className="w-full mt-8 bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">
             Lưu Thay Đổi
           </button>
        </div>

        {/* Financial & Security */}
        <div className="space-y-8">
           <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-8 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-6">
                <Wallet className="text-emerald-500" />
                <h3 className="font-bold text-lg">Quy định Tài chính</h3>
              </div>
              <div className="space-y-4">
                 <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl">
                    <span className="text-sm font-medium">Hạn mức rút tối thiểu</span>
                    <span className="font-bold">200,000đ</span>
                 </div>
                 <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl">
                    <span className="text-sm font-medium">Ngưỡng đóng thuế TNCN</span>
                    <span className="font-bold">2,000,000đ</span>
                 </div>
              </div>
           </div>

           <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-8 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-6">
                <ShieldCheck className="text-amber-500" />
                <h3 className="font-bold text-lg">Bảo mật & Bảo trì</h3>
              </div>
              <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl">
                 <div>
                    <div className="text-sm font-bold">Chế độ bảo trì</div>
                    <div className="text-[10px] text-slate-400 uppercase">Tạm đóng toàn hệ thống</div>
                 </div>
                 <div className="w-12 h-6 bg-slate-200 dark:bg-slate-800 rounded-full relative">
                    <div className="w-4 h-4 bg-white rounded-full absolute left-1 top-1"></div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
