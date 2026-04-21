import { AnalyticsService } from "@/application/use-cases/AnalyticsService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { Sparkles, Map, TrendingUp, Users, Package, DollarSign, ArrowRight, Activity } from "lucide-react";
import React from "react";

const analyticsService = new AnalyticsService();

export default async function AdminDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const stats = await analyticsService.getGlobalStats();

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black tracking-tight mb-2 font-display text-white text-glow-gold">
            Hệ thống <span className="text-accent">Quản trị</span>
          </h1>
          <p className="text-muted font-medium font-body flex items-center gap-2">
            <Activity size={16} className="text-accent animate-pulse" />
            Trạng thái vận hành: <span className="text-white font-bold">Tối ưu</span>. Chào mừng trở lại, {session.user.name}.
          </p>
        </div>
        <a href="/admin/ai-assistant" className="group flex items-center gap-3 bg-accent text-bg-primary px-8 py-4 rounded-2xl font-bold shadow-[0_0_30px_-5px_rgba(255,215,0,0.3)] hover:scale-[1.03] active:scale-95 transition-all">
          <Sparkles size={20} />
          <span className="font-display uppercase tracking-wider text-xs">Phân tích Intelligence</span>
          <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-all" />
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Doanh thu" 
          value={`${stats.revenue.toLocaleString()}₫`} 
          icon={<DollarSign size={24} />} 
          trend="+12.5%" 
          isGlow 
          variant="gold"
        />
        <StatCard 
          title="Hoa hồng" 
          value={`${stats.commissions.toLocaleString()}₫`} 
          icon={<TrendingUp size={24} />} 
          trend="+5.2%" 
          variant="green"
        />
        <StatCard 
          title="Thành viên" 
          value={stats.users.toString()} 
          icon={<Users size={24} />} 
          trend="+24" 
          variant="slate"
        />
        <StatCard 
          title="Đơn hàng" 
          value={stats.orders.toString()} 
          icon={<Package size={24} />} 
          trend="+8" 
          variant="glass"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Regional Heatmap Section */}
        <div className="lg:col-span-8 p-[1px] rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent">
          <div className="bg-bg-secondary/40 backdrop-blur-3xl rounded-[2.5rem] p-10 flex flex-col gap-10 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-2xl font-bold flex items-center gap-3 text-white">
                <div className="p-3 bg-accent/10 rounded-2xl">
                  <Map size={24} className="text-accent" />
                </div>
                Phân bổ đơn hàng
              </h3>
              <span className="text-[10px] font-black bg-accent/10 text-accent border border-accent/20 px-4 py-1.5 rounded-full uppercase tracking-[0.2em] animate-pulse">Live</span>
            </div>
            
            <div className="flex flex-col md:flex-row gap-12">
              <div className="flex-1 min-h-[350px] rounded-[2rem] bg-bg-primary/50 flex items-center justify-center relative overflow-hidden shadow-inner border border-white/5">
                  <div className="w-80 h-80 bg-accent/5 rounded-full blur-[100px] absolute -top-20 -left-10" />
                  <div className="w-64 h-64 bg-info/5 rounded-full blur-[100px] absolute -bottom-10 -right-10" />
                  
                  <div className="relative z-10 flex flex-col items-center gap-4">
                    <span className="font-display font-black uppercase tracking-[0.3em] text-[10px] text-muted">Bản đồ nhiệt Logistics</span>
                    <div className="flex items-center gap-3 px-6 py-3 bg-white/5 backdrop-blur-xl rounded-full shadow-2xl border border-white/10">
                      <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_10px_theme(colors.accent)]" />
                      <span className="text-[10px] font-bold tracking-widest text-accent uppercase">Đang đồng bộ</span>
                    </div>
                  </div>
              </div>
              
              <div className="md:w-72 space-y-8">
                <RegionRank name="Hồ Chí Minh" density={85} color="accent" />
                <RegionRank name="Cần Thơ" density={62} color="info" />
                <RegionRank name="Đà Nẵng" density={45} color="muted" />
                <RegionRank name="Hà Nội" density={38} color="muted" />
                <RegionRank name="Sóc Trăng" density={22} color="accent" opacity="0.3" />
              </div>
            </div>
          </div>
        </div>

        {/* Floating Actions Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="bg-accent rounded-[2.5rem] p-10 text-bg-primary shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <TrendingUp size={120} />
            </div>
            <h3 className="font-display text-2xl font-black mb-10 flex items-center gap-3 relative z-10">
              Phím tắt
              <div className="w-2 h-2 bg-bg-primary rounded-full animate-bounce" />
            </h3>
            <div className="flex flex-col gap-3 relative z-10">
               <ActionLink href="/admin/kyc" label="Duyệt hồ sơ KYC" badge="12" dark />
               <ActionLink href="/admin/shipments" label="Điều phối vận chuyển" dark />
               <ActionLink href="/admin/payouts" label="Chi trả hoa hồng" dark />
               <ActionLink href="/admin/inventory" label="Quản lý kho (FEFO)" dark />
               <ActionLink href="/admin/logs" label="Nhật ký bảo mật" dark />
            </div>
          </div>

          <div className="p-8 glass-card rounded-[2rem] border-white/5">
             <p className="text-[11px] font-black uppercase text-accent/60 tracking-[.25em] mb-4 font-display">Intelligence</p>
             <p className="text-sm font-medium text-muted leading-relaxed font-body">
              Hệ thống AI đang phân tích dữ liệu tồn kho từ <span className="text-white font-bold">Cần Thơ</span> để tối ưu hóa lộ trình Logistics giai đoạn 2.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, variant, isGlow }: { title: string, value: string, icon: React.ReactNode, trend: string, variant: string, isGlow?: boolean }) {
  const styles: Record<string, string> = {
    gold: "text-accent bg-accent/10 border-accent/20",
    green: "text-success bg-success/10 border-success/20",
    slate: "text-muted bg-white/5 border-white/10",
    glass: "text-white bg-white/5 border-white/10 backdrop-blur-xl",
  };

  return (
    <div className="group relative p-[1px] rounded-[2.5rem] transition-all hover:scale-[1.02] duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-[2.5rem]" />
      <div className="relative bg-bg-secondary/60 backdrop-blur-2xl p-8 rounded-[2.5rem] shadow-xl flex flex-col gap-6 border border-white/5">
        <div className="flex justify-between items-start">
          <div className={`p-4 rounded-2xl border ${styles[variant]}`}>{icon}</div>
          <span className="text-[10px] font-black bg-success/10 text-success px-3 py-1 rounded-full uppercase tracking-wider">{trend}</span>
        </div>
        <div>
          <p className="text-[10px] font-black text-muted uppercase tracking-[.2em] mb-2 font-display">{title}</p>
          <p className={`text-4xl font-black tracking-tighter font-display ${isGlow ? 'text-glow-gold text-accent' : 'text-white'}`}>
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

function RegionRank({ name, density, color, opacity = "1" }: { name: string, density: number, color: string, opacity?: string }) {
  return (
    <div className="space-y-3 transition-opacity" style={{ opacity }}>
      <div className="flex justify-between text-[10px] font-bold uppercase tracking-[.15em] font-display">
        <span className="text-muted">{name}</span>
        <span className={`text-${color === 'accent' ? 'accent' : 'info'}`}>{density}%</span>
      </div>
      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden shadow-inner border border-white/5">
        <div 
          className={`h-full bg-gradient-to-r from-accent to-${color === 'accent' ? 'success' : 'info'} rounded-full`} 
          style={{ width: `${density}%` }} 
        />
      </div>
    </div>
  );
}

function ActionLink({ href, label, badge, dark }: { href: string, label: string, badge?: string, dark?: boolean }) {
  return (
    <a href={href} className={`flex justify-between items-center p-5 rounded-2xl transition-all group ${dark ? 'hover:bg-bg-primary/40 hover:text-white' : 'hover:bg-white/5'}`}>
      <span className={`text-sm font-bold transition-all group-hover:translate-x-1 ${dark ? 'text-bg-primary/80 group-hover:text-white' : 'text-muted group-hover:text-accent'}`}>
        {label}
      </span>
      {badge ? (
        <span className="bg-bg-primary text-accent text-[10px] font-black px-3 py-1.5 rounded-xl shadow-lg">{badge}</span>
      ) : (
        <ArrowRight size={16} className={`opacity-20 group-hover:opacity-100 transition-all ${dark ? 'text-white' : 'text-accent'}`} />
      )}
    </a>
  );
}
