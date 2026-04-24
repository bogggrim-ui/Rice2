import { getSystemAnalyticsAction } from "@/app/actions/owner";
import { 
  Users, 
  ShoppingBag, 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Activity
} from "lucide-react";
import { RevenueChart, UserGrowthChart } from "@/components/owner/SystemCharts";

export default async function OwnerAnalyticsPage() {
  const analytics = await getSystemAnalyticsAction();

  return (
    <div className="analytics-container">
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>Tổng Quan Hệ Thống</h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>Báo cáo hiệu suất toàn diện cho chủ sở hữu.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-glass flex items-center gap-2"><Clock size={16} /> 7 ngày qua</button>
          <button className="btn-primary flex items-center gap-2">Xuất báo cáo</button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid-4" style={{ marginBottom: '40px' }}>
        <div className="card-glass p-6">
          <div className="flex-row justify-between mb-4">
            <div className="icon-box-blue"><Users size={24} /></div>
            <span className="badge-success">+12% <ArrowUpRight size={14} /></span>
          </div>
          <p className="text-muted text-sm font-bold uppercase tracking-wider">Tổng Người Dùng</p>
          <h2 className="text-3xl font-black mt-1">{analytics.totalUsers}</h2>
        </div>

        <div className="card-glass p-6">
          <div className="flex-row justify-between mb-4">
            <div className="icon-box-green"><ShoppingBag size={24} /></div>
            <span className="badge-success">+5% <ArrowUpRight size={14} /></span>
          </div>
          <p className="text-muted text-sm font-bold uppercase tracking-wider">Tổng Đơn Hàng</p>
          <h2 className="text-3xl font-black mt-1">{analytics.totalOrders}</h2>
        </div>

        <div className="card-glass p-6">
          <div className="flex-row justify-between mb-4">
            <div className="icon-box-purple"><DollarSign size={24} /></div>
            <span className="badge-danger">-2% <ArrowDownRight size={14} /></span>
          </div>
          <p className="text-muted text-sm font-bold uppercase tracking-wider">Doanh Thu (VNĐ)</p>
          <h2 className="text-3xl font-black mt-1">{analytics.totalRevenue.toLocaleString()}</h2>
        </div>

        <div className="card-glass p-6">
          <div className="flex-row justify-between mb-4">
            <div className="icon-box-orange"><TrendingUp size={24} /></div>
            <span className="badge-neutral">Ổn định</span>
          </div>
          <p className="text-muted text-sm font-bold uppercase tracking-wider">Tăng Trưởng</p>
          <h2 className="text-3xl font-black mt-1">18.5%</h2>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '40px' }}>
        <div className="card-glass p-8">
          <div className="flex-row justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <DollarSign size={20} className="text-purple" /> Xu Hướng Doanh Thu
            </h3>
            <select className="bg-transparent border-none text-sm font-bold text-muted cursor-pointer">
              <option>6 tháng qua</option>
              <option>12 tháng qua</option>
            </select>
          </div>
          <RevenueChart data={analytics.revenueTrend} />
        </div>

        <div className="card-glass p-8">
          <div className="flex-row justify-between mb-8">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Users size={20} className="text-blue" /> Tăng Trưởng Người Dùng
            </h3>
          </div>
          <UserGrowthChart data={analytics.userTrend} />
        </div>
      </div>

      <div className="grid-2">
        {/* Recent Activity */}
        <div className="card-glass p-8">
          <div className="flex-row justify-between mb-8">
            <h3 className="text-xl font-bold">Đơn Hàng Gần Đây</h3>
            <button className="text-sm font-bold text-primary">Xem tất cả</button>
          </div>
          <div className="flex-col gap-6">
            {analytics.recentOrders.map((order: any) => (
              <div key={order.id} className="flex-row justify-between items-center pb-4 border-b">
                <div className="flex-row gap-4">
                  <div className="avatar-sm bg-slate-100">{order.user.name[0]}</div>
                  <div>
                    <p className="font-bold">{order.user.name}</p>
                    <p className="text-xs text-muted flex items-center gap-1"><Clock size={10} /> {new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-success">+{Number(order.finalAmount).toLocaleString()} đ</p>
                  <p className="text-xs text-muted">{order.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="card-glass p-8">
          <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
            <Activity size={20} className="text-primary" /> Tình Trạng Hệ Thống
          </h3>
          <div className="flex-col gap-8">
            <div>
              <div className="flex-row justify-between mb-2">
                <span className="text-sm font-bold">Lưu lượng Server</span>
                <span className="text-sm text-primary font-bold">64%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-blue" style={{ width: '64%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex-row justify-between mb-2">
                <span className="text-sm font-bold">Dung lượng Database</span>
                <span className="text-sm text-green font-bold">32%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-green" style={{ width: '32%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex-row justify-between mb-2">
                <span className="text-sm font-bold">Thời gian phản hồi (ms)</span>
                <span className="text-sm text-orange font-bold">120ms</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-orange" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
