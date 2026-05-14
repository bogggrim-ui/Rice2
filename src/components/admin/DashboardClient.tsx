"use client";

import { useState } from "react";
import { 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Map as MapIcon,
  Search,
  CheckCircle2,
  Clock,
  Zap,
  ChevronRight
} from "lucide-react";
import { approveUser } from "@/app/actions/admin";
import Link from "next/link";

interface DashboardClientProps {
  initialPendingUsers: any[];
  stats: any;
  /** True khi Prisma / DB lỗi — hiển thị cảnh báo thay vì chỉ số 0 im lặng */
  dataLoadFailed?: boolean;
}

export function DashboardClient({ initialPendingUsers, stats, dataLoadFailed }: DashboardClientProps) {
  const [pendingUsers, setPendingUsers] = useState(initialPendingUsers);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleApprove = async (userId: string) => {
    setLoadingId(userId);
    try {
      const res = await approveUser(userId);
      if (!res.success) {
        alert(res.error);
        return;
      }
      setPendingUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error(err);
      alert("Lỗi khi duyệt người dùng");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      {dataLoadFailed && (
        <div
          role="alert"
          style={{
            padding: "14px 18px",
            borderRadius: "12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.5,
          }}
        >
          Không tải được dữ liệu dashboard (thường do <code>DATABASE_URL</code> / mật khẩu Postgres trên host deploy không đúng, DB bị pause, hoặc SSL).
          Host có thể là Supabase, Neon, RDS, v.v. — kiểm tra log server và biến môi trường Production, rồi redeploy.
        </div>
      )}
      {/* Title Header */}
      <div className="justify-between">
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Mùa Vụ Hệ Thống</h1>
          <p style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', marginTop: '4px' }}>Quản lý Đối tác & Mạng lưới Phân phối</p>
        </div>
        <div className="flex-row" style={{ gap: '12px' }}>
           <div style={{ background: '#f8fafc', padding: '8px 16px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }} />
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#64748b' }}>Hệ thống trực tuyến</span>
           </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Approvals Column */}
        <div className="col-4">
          <div className="card-premium card-premium--no-hover-lift" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div className="justify-between" style={{ marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Yêu Cầu Chờ Duyệt</h3>
                <p style={{ fontSize: '13px', color: '#64748b' }}>Xem xét hồ sơ đại lý mới</p>
              </div>
              {pendingUsers.length > 0 && (
                <div className="badge-alert">{pendingUsers.length} Cần xử lý</div>
              )}
            </div>

            <div className="flex-col" style={{ gap: '16px', flex: 1 }}>
              {pendingUsers.length > 0 ? pendingUsers.slice(0, 3).map((user) => (
                <ApprovalItem 
                  key={user.id}
                  id={user.id}
                  name={user.name || "Nguời dùng mới"} 
                  detail={`${user.role} • ${user.email}`} 
                  initials={user.name ? user.name.substring(0, 2).toUpperCase() : "US"} 
                  time={new Date(user.createdAt).toLocaleDateString('vi-VN')}
                  onApprove={() => handleApprove(user.id)}
                  loading={loadingId === user.id}
                />
              )) : (
                <div className="flex-col" style={{ alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '40px 0', opacity: 0.6 }}>
                   <CheckCircle2 size={40} className="text-emerald-500" />
                   <p style={{ fontSize: '13px', fontWeight: '600' }}>Đã xử lý hết yêu cầu</p>
                </div>
              )}
            </div>

            <Link href="/admin/users/approvals" style={{ 
              width: '100%', marginTop: '24px', padding: '16px', border: 'none', borderTop: '1px solid #f1f5f9', 
              background: 'transparent', color: '#14532d', fontWeight: '800', fontSize: '13px', cursor: 'pointer',
              textDecoration: 'none', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}>
              Xem tất cả yêu cầu
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Stats and Map Column */}
        <div className="col-8">
          <div className="flex-col" style={{ gap: '32px', minHeight: 0, width: '100%' }}>
            {/* Stats Cards */}
            <div className="stat-grid-3 admin-dashboard-stat-row">
              <StatCard 
                title="Tổng Doanh Số Đóng Góp" 
                value={`${(stats.revenue / 1000000000).toFixed(1)} Tỷ`} 
                change="+12.5%" 
                isUp={true} 
                icon={<DollarSign size={20} />} 
                subtext="Tổng doanh thu đơn hàng"
              />
              <StatCard 
                title="Tỷ Lệ Tăng Trưởng" 
                value="8.4%" 
                change="+2.1%" 
                isUp={true} 
                icon={<TrendingUp size={20} />} 
                subtext="So với tháng trước"
              />
              <StatCard 
                title="Đối Tác Hoạt Động" 
                value={stats.users.toString()} 
                change="" 
                isUp={true} 
                icon={<Users size={20} />} 
                subtext="Hệ thống đại lý & CTV"
                isSpecial={true}
              />
            </div>

            {/* Network Map Area */}
            <div
              className="card-premium card-premium--no-hover-lift admin-dashboard-map-panel"
              style={{
              height: 'auto',
              flexShrink: 0,
              minHeight: '400px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0'
            }}
            >
              <div style={{ textAlign: 'center', padding: '8px 0 18px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'white', boxShadow: '0 8px 24px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <MapIcon size={24} color="#14532d" />
                </div>
                <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#1e293b' }}>Bản Đồ Mạng Lưới Tương Tác</h2>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', fontWeight: '500' }}>Trực quan hóa phân bổ thị trường theo khu vực</p>
              </div>

              <div style={{ position: 'relative', minHeight: '290px', borderRadius: '18px', overflow: 'hidden' }}>
                {/* Actual Map Background */}
                <div style={{ 
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'url("/images/vietnam-map.png")', 
                  backgroundSize: 'contain', 
                  backgroundPosition: 'center', 
                  backgroundRepeat: 'no-repeat',
                  opacity: 0.8,
                  zIndex: 0,
                  filter: 'grayscale(100%) brightness(1.2) contrast(0.8)'
                }} />
                
                {/* Node Labels */}
                <RegionNode top="12%" left="20%" label="Tây Bắc Bộ" count={12} color="#10b981" />
                <RegionNode top="36%" left="44%" label="Bắc Trung Bộ" count={8} color="#f59e0b" />
                <RegionNode bottom="26%" right="28%" label="Đông Nam Bộ" count={24} color="#3b82f6" />
                <RegionNode bottom="14%" left="37%" label="ĐBSCL" count={36} color="#ef4444" />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex-col" style={{ gap: '16px' }}>
               <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Hành Động Nhanh</h3>
               <div className="stat-grid-3 admin-dashboard-quick-row">
                  <Link href="/admin/agencies" style={{ textDecoration: 'none' }}>
                    <div className="card-premium card-premium--no-hover-lift" style={{ background: '#14532d', color: 'white', borderColor: '#14532d', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '24px' }}>
                       <Users size={32} />
                       <span style={{ fontSize: '14px', fontWeight: '800', textAlign: 'center' }}>Cấp Tài Khoản Đại Lý/CTV</span>
                    </div>
                  </Link>
                  <Link href="/admin/products" style={{ textDecoration: 'none' }}>
                    <div className="card-premium card-premium--no-hover-lift" style={{ background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '24px' }}>
                       <Package size={32} className="text-emerald-700" />
                       <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', textAlign: 'center' }}>Thêm Sản Phẩm Mới</span>
                    </div>
                  </Link>
                  <Link href="/admin/analytics" style={{ textDecoration: 'none' }}>
                    <div className="card-premium card-premium--no-hover-lift" style={{ background: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '24px' }}>
                       <Zap size={32} className="text-amber-500" />
                       <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', textAlign: 'center' }}>Báo Cáo Thu Hoạch</span>
                    </div>
                  </Link>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegionNode({ top, left, right, bottom, label, count, color }: any) {
  return (
    <div style={{ 
      position: 'absolute', top, left, right, bottom, 
      background: 'white', padding: '10px 14px', borderRadius: '12px', 
      boxShadow: '0 10px 25px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '10px',
      animation: 'fadeIn 0.5s ease-out', border: '1px solid #f1f5f9', zIndex: 2
    }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
      <div className="flex-col" style={{ gap: '2px' }}>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#1e293b' }}>{label}</span>
        <span style={{ fontSize: '9px', fontWeight: '700', color: '#94a3b8' }}>{count} Đối tác</span>
      </div>
    </div>
  );
}

function ApprovalItem({ id, name, detail, initials, time, color, onApprove, loading }: any) {
  return (
    <div style={{ padding: '20px', borderRadius: '20px', border: '1px solid #f1f5f9', background: 'white', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
      <div className="justify-between" style={{ marginBottom: '16px' }}>
        <div className="flex-row">
          <div style={{ 
            width: '44px', height: '44px', borderRadius: '14px', 
            background: color || '#f8fafc', border: '1px solid #f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontWeight: '900', color: color ? 'white' : '#64748b', fontSize: '14px'
          }}>
            {initials}
          </div>
          <div className="flex-col" style={{ gap: '2px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>{name}</h4>
            <p style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{detail}</p>
          </div>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '700', color: '#cbd5e1' }}>{time}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <button 
          onClick={onApprove}
          disabled={loading}
          className="btn-primary" 
          style={{ padding: '10px', fontSize: '12px', fontWeight: '800' }}
        >
          {loading ? "..." : "Duyệt Ngay"}
        </button>
        <button className="btn-outline" style={{ padding: '10px', fontSize: '12px', fontWeight: '800' }}>Hồ Sơ</button>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, isUp, icon, subtext, isSpecial }: any) {
  return (
    <div className="card-premium card-premium--no-hover-lift" style={{ 
      background: isSpecial ? '#fffbeb' : 'white', 
      borderColor: isSpecial ? '#fef3c7' : '#f1f5f9',
      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.04)'
    }}>
      <div className="justify-between" style={{ marginBottom: '24px' }}>
        <div style={{ 
          padding: '10px', borderRadius: '12px', 
          background: isSpecial ? '#fef3c7' : '#f8fafc', 
          color: isSpecial ? '#d97706' : '#14532d',
          border: `1px solid ${isSpecial ? '#fde68a' : '#f1f5f9'}`
        }}>
          {icon}
        </div>
        {change && (
          <div style={{ 
            fontSize: '10px', fontWeight: '800', padding: '4px 10px', borderRadius: '99px',
            background: isUp ? '#f0fdf4' : '#fef2f2', color: isUp ? '#16a34a' : '#ef4444',
            border: `1px solid ${isUp ? '#dcfce7' : '#fee2e2'}`
          }}>
            {change}
          </div>
        )}
      </div>
      <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>{title}</p>
      <h2 style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a', marginBottom: '4px' }}>{value}</h2>
      <p style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>{subtext}</p>
    </div>
  );
}
