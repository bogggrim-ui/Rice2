import { AnalyticsService } from "@/application/use-cases/AnalyticsService";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Map as MapIcon,
  Search,
  CheckCircle2,
  Clock
} from "lucide-react";
import React from "react";

const analyticsService = new AnalyticsService();

export default async function AdminDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const stats = await analyticsService.getGlobalStats();

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      {/* Title Header */}
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Mùa Vụ Hệ Thống</h1>
        <p style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', marginTop: '4px' }}>Quản lý Đối tác & Mạng lưới Phân phối</p>
      </div>

      <div className="dashboard-grid">
        {/* Approvals Column */}
        <div className="col-4">
          <div className="card-premium">
            <div className="justify-between" style={{ marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Yêu Cầu Chờ Duyệt</h3>
                <p style={{ fontSize: '13px', color: '#64748b' }}>Xem xét hồ sơ đại lý mới</p>
              </div>
              <div className="badge-alert">3 Cần xử lý</div>
            </div>

            <div className="flex-col" style={{ gap: '16px' }}>
              <ApprovalItem 
                name="Tiếp Vận Verdant" 
                detail="Nhà phân phối cấp 2 • Miền Tây" 
                initials="VL" 
                time="2 giờ trước"
              />
              <ApprovalItem 
                name="Trần Minh Quân" 
                detail="Đại lý KOL • 45k Reach" 
                initials="MQ" 
                time="5 giờ trước"
                color="#0ea5e9"
              />
            </div>

            <button style={{ 
              width: '100%', marginTop: '24px', padding: '16px', border: 'none', borderTop: '1px solid #f1f5f9', 
              background: 'transparent', color: '#14532d', fontWeight: '700', fontSize: '14px', cursor: 'pointer'
            }}>Xem tất cả yêu cầu</button>
          </div>
        </div>

        {/* Stats and Map Column */}
        <div className="col-8">
          <div className="flex-col" style={{ gap: '32px' }}>
            {/* Stats Cards */}
            <div className="stat-grid-3">
              <StatCard 
                title="Tổng Doanh Số Đóng Góp" 
                value={`${(stats.revenue / 25000).toFixed(1)} Tỷ`} 
                change="+12.5%" 
                isUp={true} 
                icon={<DollarSign size={20} />} 
                subtext="Trong 30 ngày qua"
              />
              <StatCard 
                title="Tỷ Lệ Hoàn Trả" 
                value="3.8%" 
                change="-1.2%" 
                isUp={false} 
                icon={<TrendingDown size={20} />} 
                subtext="Toàn bộ mạng lưới"
              />
              <StatCard 
                title="Đối Tác Hoạt Động" 
                value={stats.users.toString()} 
                change="" 
                isUp={true} 
                icon={<Users size={20} />} 
                subtext="Sẵn sàng phân bổ hoa hồng"
                isSpecial={true}
              />
            </div>

            {/* Network Map Area */}
            <div className="card-premium" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', position: 'relative' }}>
              <div style={{ textAlign: 'center', zIndex: 10 }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  <MapIcon size={30} color="#94a3b8" />
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#cbd5e1' }}>Bản Đồ Mạng Lưới Tương Tác</h2>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginTop: '8px' }}>Chọn một vùng để xem chi tiết</p>
              </div>

              {/* Node Labels */}
              <div style={{ position: 'absolute', top: '25%', left: '20%', background: 'white', padding: '12px 16px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: '12px', fontWeight: '800' }}>Tây Bắc Bộ</span>
              </div>
              <div style={{ position: 'absolute', bottom: '30%', right: '25%', background: 'white', padding: '12px 16px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ fontSize: '12px', fontWeight: '800' }}>Đông Nam Bộ</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApprovalItem({ name, detail, initials, time, color }: any) {
  return (
    <div style={{ padding: '20px', borderRadius: '16px', border: '1px solid #f1f5f9', background: 'white' }}>
      <div className="justify-between" style={{ marginBottom: '16px' }}>
        <div className="flex-row">
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: color || '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: color ? 'white' : '#94a3b8' }}>
            {initials}
          </div>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '800' }}>{name}</h4>
            <p style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{detail}</p>
          </div>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '700', color: '#cbd5e1' }}>{time}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <button className="btn-primary" style={{ padding: '8px', fontSize: '12px' }}>Duyệt Ngay</button>
        <button className="btn-outline">Xem Hồ Sơ</button>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, isUp, icon, subtext, isSpecial }: any) {
  return (
    <div className="card-premium" style={{ background: isSpecial ? '#fffbeb' : 'white', borderColor: isSpecial ? '#fef3c7' : '#e2e8f0' }}>
      <div className="justify-between" style={{ marginBottom: '24px' }}>
        <div style={{ padding: '10px', borderRadius: '10px', background: isSpecial ? '#fef3c7' : '#f1f5f9', color: isSpecial ? '#d97706' : '#64748b' }}>
          {icon}
        </div>
        {change && (
          <div style={{ 
            fontSize: '10px', fontWeight: '800', padding: '4px 8px', borderRadius: '99px',
            background: isUp ? '#f0fdf4' : '#fef2f2', color: isUp ? '#16a34a' : '#ef4444'
          }}>
            {change}
          </div>
        )}
      </div>
      <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>{title}</p>
      <h2 style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a', marginBottom: '4px' }}>{value}</h2>
      <p style={{ fontSize: '11px', fontWeight: '600', color: '#94a3b8' }}>{subtext}</p>
    </div>
  );
}

export const runtime = 'edge';
