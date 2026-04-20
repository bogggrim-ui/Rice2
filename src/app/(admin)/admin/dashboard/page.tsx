import { AnalyticsService } from "@/application/use-cases/AnalyticsService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { Sparkles, Map, TrendingUp, Users, Package, DollarSign, ArrowRight } from "lucide-react";
import "../../admin.css";

const analyticsService = new AnalyticsService();

export default async function AdminDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const stats = await analyticsService.getGlobalStats();

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-1 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400">
            Hệ thống Quản trị
          </h1>
          <p className="text-slate-500 font-medium">Chào mừng trở lại, <span className="text-blue-600 dark:text-blue-400 font-bold">{session.user.name}</span>.</p>
        </div>
        <a href="/admin/ai-assistant" className="group flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-4 rounded-3xl font-bold shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">
          <Sparkles size={20} className="text-blue-400 dark:text-blue-600" />
          <span>Hỏi AI Intelligence</span>
          <ArrowRight size={18} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Doanh thu" value={`${stats.revenue.toLocaleString()}₫`} icon={<DollarSign size={24} />} trend="+12.5%" color="blue" />
        <StatCard title="Hoa hồng" value={`${stats.commissions.toLocaleString()}₫`} icon={<TrendingUp size={24} />} trend="+5.2%" color="indigo" />
        <StatCard title="Thành viên" value={stats.users.toString()} icon={<Users size={24} />} trend="+24" color="violet" />
        <StatCard title="Đơn hàng" value={stats.orders.toString()} icon={<Package size={24} />} trend="+8" color="slate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Regional Heatmap Placeholder */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 flex flex-col gap-8 shadow-sm">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-xl flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-xl">
                <Map size={24} className="text-blue-500" />
              </div>
              Phân bổ đơn hàng
            </h3>
            <span className="text-[10px] font-black bg-blue-500 text-white px-3 py-1 rounded-full uppercase tracking-widest">Real-time</span>
          </div>
          
          <div className="flex flex-col md:flex-row gap-10">
            <div className="flex-1 min-h-[300px] rounded-[2rem] bg-slate-100 dark:bg-slate-950 flex items-center justify-center relative overflow-hidden border border-slate-200 dark:border-white/5">
                {/* Simple Heatmap Visual */}
                <div className="text-slate-400 text-sm flex flex-col items-center gap-3">
                  <div className="w-64 h-64 bg-blue-500/10 rounded-full blur-3xl absolute -top-10 -left-10" />
                  <div className="w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl absolute bottom-10 right-10" />
                  <span className="relative z-10 font-bold uppercase tracking-widest text-xs opacity-40">Bản đồ nhiệt Việt Nam</span>
                  <div className="relative z-10 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 rounded-full shadow-lg border border-slate-100 dark:border-white/5">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-black">Syncing...</span>
                  </div>
                </div>
            </div>
            
            <div className="md:w-64 space-y-6">
              <RegionRank name="Hồ Chí Minh" density={85} />
              <RegionRank name="Cần Thơ" density={62} />
              <RegionRank name="Đà Nẵng" density={45} />
              <RegionRank name="Hà Nội" density={38} />
              <RegionRank name="Sóc Trăng" density={22} />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-4 bg-slate-900 dark:bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl">
          <h3 className="font-black text-xl mb-8 flex items-center gap-3">
            Lối tắt
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
          </h3>
          <div className="flex flex-col gap-2">
             <ActionLink href="/admin/kyc" label="Duyệt hồ sơ KYC" badge="12" />
             <ActionLink href="/admin/shipments" label="Điều phối vận chuyển" />
             <ActionLink href="/admin/payouts" label="Chi trả hoa hồng" />
             <ActionLink href="/admin/inventory" label="Quản lý kho (FEFO)" />
             <ActionLink href="/admin/logs" label="Nhật ký bảo mật" />
          </div>

          <div className="mt-12 p-6 bg-white/5 rounded-3xl border border-white/5">
             <p className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-2">Hệ thống AI</p>
             <p className="text-xs font-medium text-white/60 leading-relaxed">AI đang phân tích dữ liệu kho để tối ưu hóa lộ trình giao hàng.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, color }: { title: string, value: string, icon: React.ReactNode, trend: string, color: string }) {
  const colors: Record<string, string> = {
    blue: "text-blue-500 bg-blue-500/10",
    indigo: "text-indigo-500 bg-indigo-500/10",
    violet: "text-violet-500 bg-violet-500/10",
    slate: "text-slate-500 bg-slate-500/10",
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3 rounded-2xl ${colors[color]}`}>{icon}</div>
        <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-lg uppercase tracking-tighter">{trend}</span>
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{value}</p>
      </div>
    </div>
  );
}

function RegionRank({ name, density }: { name: string, density: number }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
        <span className="text-slate-500">{name}</span>
        <span className="text-blue-500">{density}%</span>
      </div>
      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${density}%` }} />
      </div>
    </div>
  );
}

function ActionLink({ href, label, badge }: { href: string, label: string, badge?: string }) {
  return (
    <a href={href} className="flex justify-between items-center p-4 rounded-2xl hover:bg-white/5 transition-all group">
      <span className="text-sm font-bold text-white/70 group-hover:text-blue-400 group-hover:translate-x-1 transition-all">{label}</span>
      {badge ? (
        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg">{badge}</span>
      ) : (
        <ArrowRight size={14} className="text-white/20 group-hover:text-blue-400 transition-all" />
      )}
    </a>
  );
}
