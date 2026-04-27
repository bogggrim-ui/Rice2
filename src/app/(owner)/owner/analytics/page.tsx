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
    <div className="owner-content">
      <header className="page-header flex-row justify-between">
        <div>
          <h1 className="page-title">Hệ Thống AgriSystem</h1>
          <p className="page-subtitle">Chào mừng trở lại, Yukimura. Đây là báo cáo hiệu suất toàn diện của bạn.</p>
        </div>
        <div className="flex-row gap-4">
          <button className="btn-action" style={{ background: '#f1f5f9', color: '#0f172a' }}>
            <Clock size={16} />
            7 Ngày Qua
          </button>
          <button className="btn-action">
            <Activity size={16} />
            Xuất Báo Cáo
          </button>
        </div>
      </header>

      {/* KPI Stats Grid */}
      <section className="grid-stats">
        <div className="card-glass">
          <div className="stat-card-header">
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '12px', borderRadius: '16px' }}>
              <Users size={24} />
            </div>
            <div className="trend-indicator trend-up">
              <ArrowUpRight size={12} />
              12.5%
            </div>
          </div>
          <p className="stat-label">Tổng người dùng</p>
          <h2 className="stat-value">{analytics.totalUsers}</h2>
        </div>

        <div className="card-glass">
          <div className="stat-card-header">
            <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '12px', borderRadius: '16px' }}>
              <ShoppingBag size={24} />
            </div>
            <div className="trend-indicator trend-up">
              <ArrowUpRight size={12} />
              5.2%
            </div>
          </div>
          <p className="stat-label">Tổng đơn hàng</p>
          <h2 className="stat-value">{analytics.totalOrders}</h2>
        </div>

        <div className="card-glass">
          <div className="stat-card-header">
            <div style={{ background: 'rgba(147, 51, 234, 0.1)', color: '#9333ea', padding: '12px', borderRadius: '16px' }}>
              <DollarSign size={24} />
            </div>
            <div className="trend-indicator trend-down">
              <ArrowDownRight size={12} />
              2.1%
            </div>
          </div>
          <p className="stat-label">Doanh thu (VNĐ)</p>
          <h2 className="stat-value">{analytics.totalRevenue.toLocaleString()}</h2>
        </div>

        <div className="card-glass">
          <div className="stat-card-header">
            <div style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316', padding: '12px', borderRadius: '16px' }}>
              <TrendingUp size={24} />
            </div>
            <div className="trend-indicator trend-up">
              <ArrowUpRight size={12} />
              18.5%
            </div>
          </div>
          <p className="stat-label">Tăng trưởng tháng</p>
          <h2 className="stat-value">18.5%</h2>
        </div>
      </section>

      {/* Main Charts Section */}
      <section className="grid-charts" style={{ marginBottom: '32px' }}>
        <div className="card-glass">
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Phân Tích Doanh Thu</h3>
            <div className="flex-row gap-2">
              <span style={{ width: '8px', height: '8px', background: '#fbbf24', borderRadius: '50%' }} />
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Dữ liệu thực tế</span>
            </div>
          </div>
          <RevenueChart data={analytics.revenueTrend} />
        </div>

        <div className="card-glass">
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '32px' }}>Tăng Trưởng User</h3>
          <UserGrowthChart data={analytics.userTrend} />
        </div>
      </section>

      {/* Lower Section: Orders & System Health */}
      <section className="grid-charts">
        <div className="card-glass">
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Đơn Hàng Mới Nhất</h3>
            <button style={{ background: 'none', border: 'none', color: '#fbbf24', fontSize: '13px', fontWeight: '800', cursor: 'pointer' }}>
              Tất cả đơn hàng
            </button>
          </div>
          
          <table className="admin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Ngày đặt</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {analytics.recentOrders.map((order: any) => (
                <tr key={order.id}>
                  <td>
                    <div className="flex-row">
                      <div style={{ width: '32px', height: '32px', background: '#f1f5f9', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '12px' }}>
                        {order.user.name[0]}
                      </div>
                      <span style={{ fontWeight: '700' }}>{order.user.name}</span>
                    </div>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontWeight: '800', color: '#0f172a' }}>{Number(order.finalAmount).toLocaleString()} đ</td>
                  <td>
                    <span className={`status-pill ${order.status === 'COMPLETED' ? 'success' : 'warning'}`}>
                      {order.status === 'COMPLETED' ? 'Hoàn thành' : 'Chờ xử lý'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-glass">
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '32px' }}>Trạng Thái Máy Chủ</h3>
          
          <div className="flex-col" style={{ gap: '24px' }}>
            <div>
              <div className="flex-row justify-between" style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748b' }}>CPU Load</span>
                <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>42%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '42%', height: '100%', background: 'linear-gradient(90deg, #fbbf24, #f59e0b)', borderRadius: '3px' }} />
              </div>
            </div>

            <div>
              <div className="flex-row justify-between" style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748b' }}>RAM Usage</span>
                <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>68%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '68%', height: '100%', background: 'linear-gradient(90deg, #3b82f6, #2563eb)', borderRadius: '3px' }} />
              </div>
            </div>

            <div>
              <div className="flex-row justify-between" style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748b' }}>Disk Space</span>
                <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>12%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '12%', height: '100%', background: 'linear-gradient(90deg, #10b981, #059669)', borderRadius: '3px' }} />
              </div>
            </div>

            <div style={{ marginTop: '16px', padding: '16px', background: '#f0fdf4', borderRadius: '16px', border: '1px solid #dcfce7' }}>
              <p style={{ fontSize: '12px', color: '#166534', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={14} />
                Mọi thứ đang hoạt động tuyệt vời.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


