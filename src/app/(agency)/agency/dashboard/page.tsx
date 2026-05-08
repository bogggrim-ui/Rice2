import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { 
  Package, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  ShoppingCart,
  ArrowRight,
  Zap,
  Activity,
  Box,
  Truck,
  TrendingDown,
  LayoutGrid,
  DollarSign
} from "lucide-react";
import Link from "next/link";
import React from "react";
import "@/app/agency.css";

export default async function AgencyDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "AGENCY" && session?.user?.role !== "ADMIN") redirect("/login");

  const userId = session.user.id!;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user) redirect("/login");

  const agencyWarehouse = await prisma.warehouse.findFirst({
    where: { agencyId: userId },
    include: { batches: { include: { product: true } } }
  });

  const totalStock = agencyWarehouse?.batches.reduce((acc, curr) => acc + curr.quantity, 0) || 0;
  const availableCredit = Number(user.creditLimit) - Number(user.currentDebt);
  const creditUsagePercent = Number(user.creditLimit) > 0 ? (Number(user.currentDebt) / Number(user.creditLimit)) * 100 : 0;

  return (
    <div className="dashboard-container">
      {/* Premium Header */}
      <header className="dashboard-header animate-reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <div className="status-pill premium" style={{ marginBottom: '12px' }}>
            <LayoutGrid size={12} style={{ marginRight: '6px' }} />
            Agency Command Center
          </div>
          <h1 className="header-title" style={{ fontSize: '36px', fontWeight: '800', color: 'white' }}>
            Kho hàng <span style={{ color: 'var(--color-accent)' }}>{user.name}</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}>
            <Activity size={16} color="var(--color-accent)" /> 
            Báo cáo vận hành kho và đối soát công nợ thực tế.
          </p>
        </div>
        
        <Link href="/inventory/replenish" className="btn-action premium">
          <ShoppingCart size={18} />
          <span>Nhập thêm hàng</span>
          <ArrowRight size={18} />
        </Link>
      </header>

      {/* Bento Grid Layout */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
        
        {/* Credit Card - High Priority */}
        <div className="card-premium animate-reveal delay-1" style={{ background: 'var(--color-bg-dark)', border: '1px solid var(--glass-border)', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(251, 191, 36, 0.1)', color: 'var(--color-accent)', padding: '12px', borderRadius: '16px' }}>
              <CreditCard size={24} />
            </div>
            <span className="status-pill warning">Credit Line</span>
          </div>
          
          <div className="flex-col" style={{ gap: '4px', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>DƯ NỢ HIỆN TẠI</span>
            <h2 style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-accent)' }}>
              {Number(user.currentDebt).toLocaleString()}đ
            </h2>
          </div>

          <div className="credit-progress-container">
            <div className="flex-row justify-between" style={{ marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: '700' }}>HẠN MỨC CÒN LẠI</div>
                <div style={{ color: 'var(--color-primary-light)', fontWeight: '800', fontSize: '16px' }}>{availableCredit.toLocaleString()}đ</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: '700' }}>SỬ DỤNG</div>
                <div style={{ fontWeight: '800', fontSize: '16px', color: 'white' }}>{creditUsagePercent.toFixed(1)}%</div>
              </div>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  width: `${creditUsagePercent}%`, 
                  height: '100%', 
                  background: creditUsagePercent > 80 ? 'var(--color-danger)' : 'var(--color-accent)',
                  boxShadow: `0 0 10px ${creditUsagePercent > 80 ? 'var(--color-danger)' : 'var(--color-accent)'}50`
                }}
              />
            </div>
          </div>
        </div>

        {/* Stock Status Card */}
        <div className="card-premium animate-reveal delay-2" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary)', padding: '12px', borderRadius: '16px' }}>
              <Package size={24} />
            </div>
            <span className="status-pill success">Stock Active</span>
          </div>
          
          <div className="flex-col" style={{ gap: '4px', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>TỔNG TỒN KHO</span>
            <h2 style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>
              {totalStock.toLocaleString()} <span style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>BAO</span>
            </h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="flex-row gap-3" style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '600' }}>
              <TrendingUp size={16} color="var(--color-primary)" />
              <span>Dự báo tiêu thụ: <strong>+50 bao/tuần</strong></span>
            </div>
            
            {totalStock < 20 ? (
              <div className="flex-row gap-3" style={{ fontSize: '14px', color: 'var(--color-danger)', fontWeight: '700' }}>
                <AlertCircle size={16} />
                <span>Cảnh báo: Sắp hết gạo!</span>
              </div>
            ) : (
              <div className="flex-row gap-3" style={{ fontSize: '14px', color: 'var(--color-primary)', fontWeight: '700' }}>
                <Zap size={16} />
                <span>Mức tồn kho: Rất ổn định</span>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Bento Item */}
        <div className="card-premium animate-reveal delay-3" style={{ background: 'white', padding: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <Activity size={20} color="var(--color-primary)" /> Hoạt động gần đây
          </h3>
          
          <div className="flex-col" style={{ gap: '20px' }}>
            {[
              { label: 'Đơn hàng đã xuất', value: '12', sub: 'Hôm nay', icon: <Truck size={14} /> },
              { label: 'Doanh thu tạm tính', value: '4.8M', sub: 'VND', icon: <DollarSign size={14} />, color: 'var(--color-accent)' },
              { label: 'Gạo đã rời kho', value: '240kg', sub: 'Logistics', icon: <Box size={14} /> }
            ].map((item, idx) => (
              <div key={idx} className="flex-row justify-between" style={{ padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                <div className="flex-col" style={{ gap: '2px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>{item.label}</span>
                  <div className="flex-row gap-2" style={{ fontSize: '18px', fontWeight: '900', color: item.color || 'var(--color-text-primary)' }}>
                    {item.value}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--color-text-muted)' }}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Stock Table - Expanded Bento Section */}
      <div className="card-premium animate-reveal delay-4" style={{ background: 'white', padding: '32px' }}>
        <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Package size={22} color="var(--color-primary)" /> 
              Chi tiết tại {agencyWarehouse?.name || "Chi nhánh chính"}
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>Danh sách lô hàng đang lưu kho thực tế</p>
          </div>
          <Link href="/inventory" className="btn-text" style={{ fontSize: '12px', fontWeight: '800', color: 'var(--color-primary)' }}>
            QUẢN LÝ TẤT CẢ KHO <ArrowRight size={14} style={{ marginLeft: '6px' }} />
          </Link>
        </div>
        
        <table className="admin-table">
          <thead>
            <tr>
              <th>Sản phẩm / Mã lô</th>
              <th>Khối lượng</th>
              <th>Giá trị dự kiến</th>
              <th style={{ textAlign: 'right' }}>Trình trạng</th>
            </tr>
          </thead>
          <tbody>
            {agencyWarehouse?.batches.map((batch, idx) => (
              <tr key={batch.id} className="animate-reveal" style={{ animationDelay: `${0.1 * idx}s` }}>
                <td>
                  <div className="flex-col" style={{ gap: '2px' }}>
                    <div style={{ fontWeight: '800', color: 'var(--color-text-primary)' }}>{batch.product.name}</div>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>ID: {batch.batchCode}</div>
                  </div>
                </td>
                <td>
                  <span style={{ fontSize: '18px', fontWeight: '900' }}>{batch.quantity}</span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginLeft: '4px', textTransform: 'uppercase', fontWeight: '700' }}>bao</span>
                </td>
                <td style={{ fontWeight: '800', color: 'var(--color-text-primary)' }}>
                  {(Number(batch.product.basePrice) * batch.quantity).toLocaleString()}₫
                </td>
                <td style={{ textAlign: 'right' }}>
                  <span className={`status-pill ${batch.quantity > 50 ? 'success' : 'danger'}`}>
                    {batch.quantity > 50 ? 'DỒI DÀO' : 'HẠN CHẾ'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!agencyWarehouse || agencyWarehouse.batches.length === 0) && (
          <div style={{ padding: '80px', textAlign: 'center', background: '#f8fafc', borderRadius: '24px', border: '2px dashed #e2e8f0' }}>
            <Box size={48} color="var(--color-text-muted)" style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '15px', color: 'var(--color-text-muted)', fontWeight: '600' }}>
              Kho hàng hiện tại chưa có dữ liệu lô hàng.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


