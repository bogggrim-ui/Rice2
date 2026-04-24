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
  Activity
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
      <div className="dot-pattern" />
      
      {/* Header Section */}
      <div className="dashboard-header">
        <div>
          <h1 className="header-title">
            Kho hàng <span className="text-glow-gold" style={{ color: '#fbbf24' }}>{user.name}</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} color="#fbbf24" /> Báo cáo vận hành kho và đối soát công nợ thực tế.
          </p>
        </div>
        
        <Link href="/inventory/replenish" className="replenish-btn">
          <ShoppingCart size={18} />
          <span>Nhập thêm gạo</span>
          <ArrowRight size={18} />
        </Link>
      </div>

      <div className="dashboard-grid">
        {/* Credit Line Visualizer */}
        <div className="glass-card">
          <div className="card-icon" style={{ color: '#fbbf24' }}>
            <CreditCard size={24} />
          </div>
          <div className="card-label">Premium Credit Line</div>
          <div className="card-value text-glow-gold" style={{ color: '#fbbf24' }}>
            {Number(user.currentDebt).toLocaleString()}đ
          </div>

          <div className="credit-progress-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <div className="card-label">Khả dụng</div>
                <div style={{ color: '#10b981', fontWeight: 'bold' }}>{availableCredit.toLocaleString()}đ</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="card-label">Sử dụng</div>
                <div style={{ fontWeight: 'bold' }}>{creditUsagePercent.toFixed(1)}%</div>
              </div>
            </div>
            <div className="progress-bar-bg">
              <div 
                className={`progress-bar-fill ${creditUsagePercent > 80 ? 'danger' : 'accent'}`}
                style={{ width: `${creditUsagePercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stock Status Card */}
        <div className="glass-card">
          <div className="card-icon" style={{ color: '#10b981' }}>
            <Package size={24} />
          </div>
          <div className="card-label">Tồn kho tổng quát</div>
          <div className="card-value">
            {totalStock.toLocaleString()} <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>bao</span>
          </div>
          
          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="status-indicator">
              <TrendingUp size={16} />
              <span>Dự báo tiêu thụ: <strong>+50 bao/tuần</strong></span>
            </div>
            
            {totalStock < 20 ? (
              <div className="status-indicator error">
                <AlertCircle size={16} />
                <span>Cảnh báo: Sắp hết gạo!</span>
              </div>
            ) : (
              <div className="status-indicator success">
                <Zap size={16} />
                <span>Mức tồn kho: Ổn định</span>
              </div>
            )}
          </div>
        </div>

        {/* Action & Stats Sidebar */}
        <div className="glass-card stats-sidebar">
          <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Activity size={20} color="#fbbf24" /> Hoạt động gần đây
          </h3>
          
          <div className="sidebar-item">
            <span className="sidebar-label">Đơn hàng đã xuất</span>
            <div style={{ textAlign: 'right' }}>
              <div className="sidebar-value">12</div>
              <div className="card-label">Hôm nay</div>
            </div>
          </div>

          <div className="sidebar-item">
            <span className="sidebar-label">Doanh thu tạm tính</span>
            <div style={{ textAlign: 'right' }}>
              <div className="sidebar-value" style={{ color: '#fbbf24' }}>4.8M</div>
              <div className="card-label">VND</div>
            </div>
          </div>

          <div className="sidebar-item">
            <span className="sidebar-label">Gạo đã rời kho</span>
            <div style={{ textAlign: 'right' }}>
              <div className="sidebar-value">240kg</div>
              <div className="card-label">Logistics</div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Stock Table */}
      <div className="table-container">
        <div className="table-header">
          <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Package size={20} color="#fbbf24" /> 
            Chi tiết tại {agencyWarehouse?.name || "Chi nhánh"}
          </h3>
          <Link href="/inventory" style={{ fontSize: '10px', fontWeight: '800', color: '#fbbf24', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.15em' }}>Tất cả kho hàng</Link>
        </div>
        
        <div className="table-row head">
          <div>Sản phẩm / Mã lô</div>
          <div>Khối lượng</div>
          <div>Giá trị dự kiến</div>
          <div style={{ textAlign: 'right' }}>Trình trạng</div>
        </div>

        {agencyWarehouse?.batches.map(batch => (
          <div key={batch.id} className="table-row">
            <div>
              <div className="product-name">{batch.product.name}</div>
              <div className="product-sku">ID: {batch.batchCode}</div>
            </div>
            <div>
              <span style={{ fontSize: '18px', fontWeight: '900' }}>{batch.quantity}</span>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginLeft: '4px', textTransform: 'uppercase' }}>bao</span>
            </div>
            <div style={{ fontWeight: 'bold' }}>
              {(Number(batch.product.basePrice) * batch.quantity).toLocaleString()}₫
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ 
                fontSize: '10px', 
                fontWeight: '900', 
                padding: '6px 12px', 
                borderRadius: '100px',
                border: '1px solid',
                backgroundColor: batch.quantity > 50 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                borderColor: batch.quantity > 50 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: batch.quantity > 50 ? '#10b981' : '#ef4444'
              }}>
                {batch.quantity > 50 ? 'DỒI DÀO' : 'HẠN CHẾ'}
              </span>
            </div>
          </div>
        ))}

        {(!agencyWarehouse || agencyWarehouse.batches.length === 0) && (
          <div style={{ padding: '80px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontStyle: 'italic' }}>
            Kho hàng hiện tại chưa có dữ liệu lô hàng.
          </div>
        )}
      </div>
    </div>
  );
}

export const runtime = 'edge';
