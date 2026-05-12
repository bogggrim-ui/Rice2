import { getSystemAnalyticsAction } from "@/app/actions/owner";
import { auth } from "@/infrastructure/auth/auth";
import {
  Users,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Calendar,
  Download,
  Server,
  Zap,
} from "lucide-react";
import { RevenueChart, UserGrowthChart } from "@/components/owner/SystemCharts";

export default async function OwnerAnalyticsPage() {
  const [analytics, session] = await Promise.all([
    getSystemAnalyticsAction(),
    auth(),
  ]);

  const displayName =
    session?.user?.name?.trim() ||
    session?.user?.email?.trim() ||
    "Quản trị";

  return (
    <div className="owner-content">
      <header className="page-header animate-reveal">
        <div>
          <div className="status-pill success" style={{ marginBottom: "12px" }}>
            <Zap size={12} style={{ marginRight: "6px" }} />
            Live System Analytics
          </div>
          <h1 className="page-title">Bảng điều hành Hệ thống</h1>
          <p className="page-subtitle">
            Chào mừng trở lại, {displayName}. Hệ thống đang vận hành ở mức hiệu
            suất tối ưu.
          </p>
        </div>
        <div className="flex-row gap-4">
          <button type="button" className="btn-action secondary">
            <Calendar size={16} />
            7 Ngày Qua
          </button>
          <button type="button" className="btn-action premium">
            <Download size={16} />
            Xuất Báo Cáo
          </button>
        </div>
      </header>

      <section className="grid-stats">
        {[
          {
            label: "Tổng người dùng",
            value: analytics.totalUsers,
            icon: <Users />,
            trend: "12.5%",
            up: true,
            color: "var(--color-primary)",
          },
          {
            label: "Tổng đơn hàng",
            value: analytics.totalOrders,
            icon: <ShoppingBag />,
            trend: "5.2%",
            up: true,
            color: "#3b82f6",
          },
          {
            label: "Doanh thu (VNĐ)",
            value: analytics.totalRevenue.toLocaleString(),
            icon: <DollarSign />,
            trend: "2.1%",
            up: false,
            color: "#9333ea",
          },
          {
            label: "Tăng trưởng tháng",
            value: "18.5%",
            icon: <TrendingUp />,
            trend: "18.5%",
            up: true,
            color: "#f59e0b",
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`card-premium animate-reveal delay-${idx + 1}`}
            style={{ padding: "24px" }}
          >
            <div
              className="flex-row justify-between"
              style={{ marginBottom: "20px" }}
            >
              <div
                style={{
                  background: `${item.color}15`,
                  color: item.color,
                  padding: "12px",
                  borderRadius: "16px",
                }}
              >
                {item.icon}
              </div>
              <div
                className={`trend-indicator ${item.up ? "trend-up" : "trend-down"}`}
              >
                {item.up ? (
                  <ArrowUpRight size={12} />
                ) : (
                  <ArrowDownRight size={12} />
                )}
                {item.trend}
              </div>
            </div>
            <p className="owner-stat-kpi-label">{item.label}</p>
            <h2
              className="stat-value"
              style={{ fontSize: "32px", fontWeight: "800", marginTop: "4px" }}
            >
              {item.value}
            </h2>
          </div>
        ))}
      </section>

      <section className="grid-charts owner-dashboard-row">
        <div className="card-premium animate-reveal delay-2" style={{ padding: "32px" }}>
          <div
            className="flex-row justify-between"
            style={{ marginBottom: "40px" }}
          >
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "800" }}>
                Phân Tích Doanh Thu
              </h3>
              <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>
                Dòng tiền luân chuyển trong hệ thống
              </p>
            </div>
            <div className="flex-row gap-3">
              <div className="flex-row gap-2">
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    background: "var(--color-primary)",
                    borderRadius: "50%",
                  }}
                />
                <span style={{ fontSize: "12px", fontWeight: "700" }}>
                  Tăng trưởng
                </span>
              </div>
            </div>
          </div>
          <div style={{ height: "350px" }}>
            <RevenueChart data={analytics.revenueTrend} />
          </div>
        </div>

        <div className="card-premium animate-reveal delay-3" style={{ padding: "32px" }}>
          <h3 style={{ fontSize: "20px", fontWeight: "800", marginBottom: "8px" }}>
            Tăng Trưởng User
          </h3>
          <p
            style={{
              fontSize: "14px",
              color: "var(--color-text-secondary)",
              marginBottom: "32px",
            }}
          >
            Mạng lưới đại lý & CTV mới
          </p>
          <div style={{ height: "350px" }}>
            <UserGrowthChart data={analytics.userTrend} />
          </div>
        </div>
      </section>

      <section className="grid-charts-split">
        <div
          className="card-premium owner-orders-panel animate-reveal delay-4"
          style={{ padding: "32px" }}
        >
          <div
            className="flex-row justify-between"
            style={{ marginBottom: "32px" }}
          >
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "800" }}>
                Đơn Hàng Mới Nhất
              </h3>
              <p style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}>
                Cập nhật theo thời gian thực
              </p>
            </div>
            <button type="button" className="btn-text">
              Xem tất cả <ArrowUpRight size={14} style={{ marginLeft: "4px" }} />
            </button>
          </div>

          <div className="owner-orders-table-scroll">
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
                {analytics.recentOrders.length === 0 ? (
                  <tr className="owner-table-empty">
                    <td colSpan={4}>
                      <div className="owner-empty-orders-hint">
                        <p className="owner-empty-orders-line">
                          Chưa có đơn hàng gần đây.
                        </p>
                        <p className="owner-empty-orders-line">
                          Dữ liệu sẽ hiển thị khi có giao dịch mới trên hệ thống.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  analytics.recentOrders.map((order: any, idx: number) => {
                    const customerName =
                      order.user?.name?.trim() ||
                      order.user?.email?.trim() ||
                      "Khách";
                    const initial =
                      customerName.trim().charAt(0).toUpperCase() || "?";

                    return (
                      <tr
                        key={order.id}
                        className="animate-reveal"
                        style={{ animationDelay: `${0.1 * idx}s` }}
                      >
                        <td>
                          <div className="flex-row gap-3">
                            <div className="avatar-square">{initial}</div>
                            <span style={{ fontWeight: "700" }}>{customerName}</span>
                          </div>
                        </td>
                        <td
                          style={{
                            color: "var(--color-text-secondary)",
                            fontWeight: "600",
                          }}
                        >
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td
                          style={{
                            fontWeight: "800",
                            color: "var(--color-text-primary)",
                          }}
                        >
                          {Number(order.finalAmount).toLocaleString()} đ
                        </td>
                        <td>
                          <span
                            className={`status-pill ${order.status === "COMPLETED" ? "success" : "warning"}`}
                          >
                            {order.status === "COMPLETED"
                              ? "Hoàn thành"
                              : "Chờ xử lý"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div
          className="card-premium animate-reveal delay-5 owner-server-status-card"
          style={{
            padding: "32px",
          }}
        >
          <div className="flex-row gap-3" style={{ marginBottom: "32px" }}>
            <div
              style={{
                padding: "10px",
                background: "rgba(255,255,255,0.05)",
                borderRadius: "12px",
              }}
            >
              <Server size={20} color="var(--color-primary-light)" />
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: "800" }}>
              Trạng Thái Máy Chủ
            </h3>
          </div>

          <div className="flex-col owner-server-metrics-stack">
            {[
              { label: "CPU Load", value: 42, color: "var(--color-primary-light)" },
              { label: "RAM Usage", value: 68, color: "#3b82f6" },
              { label: "Disk Space", value: 12, color: "#f59e0b" },
            ].map((metric, idx) => (
              <div key={idx}>
                <div
                  className="flex-row justify-between"
                  style={{ marginBottom: "16px" }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "700",
                      color: "rgba(255,255,255,0.5)",
                    }}
                  >
                    {metric.label}
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: "900" }}>
                    {metric.value}%
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "6px",
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: "3px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${metric.value}%`,
                      height: "100%",
                      background: metric.color,
                      borderRadius: "3px",
                      boxShadow: `0 0 10px ${metric.color}50`,
                    }}
                  />
                </div>
              </div>
            ))}

            <div
              style={{
                marginTop: "8px",
                padding: "20px",
                background: "rgba(16, 185, 129, 0.08)",
                borderRadius: "20px",
                border: "1px solid rgba(16, 185, 129, 0.2)",
              }}
            >
              <p
                style={{
                  fontSize: "13px",
                  color: "var(--color-primary-light)",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  lineHeight: 1.5,
                  margin: 0,
                }}
              >
                <Activity size={16} />
                Hệ thống đang hoạt động ổn định.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
