import { getAnalyticsData, getAutoAIInsights } from "@/app/actions/analytics";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { AnalyticsChart } from "./charts";
import { AIIntelligencePanel } from "./ai-panel";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Package, 
  Globe, 
  Calendar,
  Filter,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import "../../../analytics.css";

interface PageProps {
  searchParams: Promise<{
    userId?: string;
    role?: string;
    region?: string;
    dateRange?: string;
  }>;
}

export default async function AnalyticsIntelligencePage({ searchParams }: PageProps) {
  const session = await auth();
  
  // Check System Admin Authorization
  const SYSTEM_ADMIN_EMAILS = (process.env.SYSTEM_ADMIN_EMAILS || "").split(",").map(e => e.trim());
  if (!session?.user?.email || !SYSTEM_ADMIN_EMAILS.includes(session.user.email)) {
    redirect("/admin/dashboard");
  }

  const params = await searchParams;
  const filters = {
    userId: params.userId,
    role: params.role,
    region: params.region,
    dateFrom: params.dateRange ? new Date(Date.now() - parseInt(params.dateRange) * 24 * 3600 * 1000) : undefined
  };

  // Fetch all data
  const data = await getAnalyticsData(filters);
  
  // Prepare Summary for AI
  const summaryForAI = {
    kpis: data.kpis,
    categories: data.categories,
    topProducts: data.topProducts,
    userSegments: data.userSegments,
    inventoryStatus: data.inventoryStatus
  };

  // Pre-generate insights
  const autoInsights = await getAutoAIInsights(summaryForAI);

  return (
    <div className="analytics-container">
      {/* Header & Filter Bar */}
      <div className="analytics-header">
        <div>
          <h1 className="text-4xl font-black text-slate-900 flex items-center gap-4">
            <BarChart3 size={40} className="text-emerald-500" />
            Analytics Intelligence
          </h1>
          <p className="text-slate-500 font-bold mt-2">Dữ liệu thông minh & Dự báo AI cho toàn hệ thống</p>
        </div>

        <div className="filter-bar">
          <div className="flex items-center gap-2 px-2 text-slate-400">
            <Filter size={16} />
          </div>
          <form className="flex gap-3">
            <select name="role" className="filter-select" defaultValue={params.role}>
              <option value="">Tất cả vai trò</option>
              <option value="AGENCY">Đại lý (Agency)</option>
              <option value="PARTNER">Cộng tác viên (Partner)</option>
              <option value="CUSTOMER">Khách hàng</option>
            </select>

            <select name="region" className="filter-select" defaultValue={params.region}>
              <option value="">Tất cả khu vực</option>
              {data.regions.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            <select name="dateRange" className="filter-select" defaultValue={params.dateRange || "30"}>
              <option value="7">7 ngày qua</option>
              <option value="30">30 ngày qua</option>
              <option value="90">90 ngày qua</option>
            </select>

            <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-slate-800 transition-all">ÁP DỤNG</button>
          </form>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Tổng Doanh Thu" 
          value={data.kpis.totalRevenue.toLocaleString() + "đ"} 
          change={data.kpis.growthRate} 
          icon={<TrendingUp size={24} />} 
          color="#10b981"
        />
        <KPICard 
          title="Tổng Đơn Hàng" 
          value={data.kpis.totalOrders.toLocaleString()} 
          icon={<Package size={24} />} 
          color="#3b82f6"
        />
        <KPICard 
          title="Người Dùng Mới" 
          value={data.kpis.totalUsers.toLocaleString()} 
          icon={<Users size={24} />} 
          color="#f59e0b"
        />
        <KPICard 
          title="Tỷ Lệ Chuyển Đổi" 
          value={data.kpis.conversionRate + "%"} 
          icon={<Globe size={24} />} 
          color="#8b5cf6"
        />
      </div>

      {/* Charts Section */}
      <div className="chart-grid">
        <AnalyticsChart 
          title="Biểu đồ doanh thu" 
          type="line" 
          data={data.timeSeries} 
          color="#10b981" 
        />
        <AnalyticsChart 
          title="Tỷ trọng nông sản" 
          type="donut" 
          data={data.categories} 
        />
        <AnalyticsChart 
          title="Sản phẩm bán chạy" 
          type="bar" 
          data={data.topProducts} 
          color="#3b82f6" 
        />
        <div className="analytics-card">
          <h3 className="card-title">Phân khúc khách hàng</h3>
          <div className="flex flex-col gap-6 mt-4">
            {data.userSegments.map((s, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-wider">{s.segment}</span>
                  <span className="text-sm font-black text-slate-900">{s.count} users</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000" 
                    style={{ 
                      width: `${(s.count / data.kpis.totalUsers) * 100}%`,
                      backgroundColor: s.color 
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Panel */}
      <AIIntelligencePanel 
        summary={summaryForAI} 
        autoInsights={autoInsights} 
        timeSeries={data.timeSeries}
      />

    </div>
  );
}

function KPICard({ title, value, change, icon, color }: any) {
  return (
    <div className="analytics-card flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="p-3 rounded-2xl" style={{ backgroundColor: `${color}15`, color: color }}>
          {icon}
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-black px-2 py-1 rounded-lg ${change >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
            {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">{title}</p>
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter">{value}</h2>
      </div>
    </div>
  );
}

export const runtime = 'edge';
