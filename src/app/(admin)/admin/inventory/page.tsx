import { InventoryService } from "@/application/use-cases/InventoryService";
import { PrismaInventoryRepository } from "@/infrastructure/repositories/PrismaRepositories";
import { AuditService } from "@/application/use-cases/AuditService";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Package, 
  History, 
  TrendingDown, 
  ArrowRightLeft,
  Calendar,
  ArrowRight,
  Activity,
  Zap,
  LayoutGrid,
  TrendingUp,
  Box,
  Truck,
  DollarSign
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

import { InventoryPredictor } from "@/application/use-cases/InventoryPredictor";

// Initialize services
const repo = new PrismaInventoryRepository();
const audit = new AuditService();
const predictor = new InventoryPredictor();
const inventoryService = new InventoryService(repo, audit, predictor);

export default async function InventoryDashboard() {
  const products = await inventoryService.getInventoryOverview();
  const { expiringSoonList, expiredCount } = await inventoryService.checkExpiringBatches();
  const lowStockAlerts = await inventoryService.getLowStockAlerts(50); // Threshold 50kg

  // Calculate stats
  const totalItems = products.length;
  const outOfStock = products.filter(p => p.stock <= 0).length;
  const totalStockValue = products.reduce((sum, p) => sum + (p.stock * p.basePrice), 0);

  return (
    <div className="dashboard-container" style={{ padding: '40px' }}>
      {/* Premium Header */}
      <header className="dashboard-header animate-reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <div className="status-pill premium" style={{ marginBottom: '12px' }}>
            <LayoutGrid size={12} style={{ marginRight: '6px' }} />
            Hệ thống Quản trị Kho Nông Sản
          </div>
          <h1 className="header-title" style={{ fontSize: '36px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
            Giám sát <span style={{ color: 'var(--color-primary)' }}>Chuỗi Cung Ứng</span>
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', marginTop: '8px' }}>
            <Activity size={16} color="var(--color-primary)" /> 
            Tối ưu hóa tồn kho, hạn sử dụng và luân chuyển hàng hóa thời gian thực.
          </p>
        </div>
        
        <div className="flex gap-4">
          <Link href="/admin/inventory/transfer" className="btn-action" style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', padding: '10px 20px', borderRadius: '14px', fontWeight: '800', fontSize: '14px', gap: '8px' }}>
            <ArrowRightLeft size={18} />
            <span>Điều chuyển kho</span>
          </Link>
          <Link href="/admin/products" className="btn-action premium" style={{ display: 'flex', alignItems: 'center', padding: '10px 20px', borderRadius: '14px', fontWeight: '800', fontSize: '14px', gap: '8px' }}>
            <Package size={18} />
            <span>Quản lý Sản phẩm</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </header>

      {/* Stats Grid - Bento Style */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '40px' }}>
        
        <div className="card-premium animate-reveal delay-1" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary)', padding: '12px', borderRadius: '16px' }}>
              <DollarSign size={24} />
            </div>
            <span className="status-pill success">Value</span>
          </div>
          <div className="flex-col" style={{ gap: '4px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>TỔNG GIÁ TRỊ KHO</span>
            <h2 style={{ fontSize: '24px', fontWeight: '900', color: 'var(--color-text-primary)', marginTop: '8px' }}>
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalStockValue)}
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px', fontWeight: '600' }}>Dựa trên giá niêm yết hiện tại</p>
          </div>
        </div>

        <div className="card-premium animate-reveal delay-2" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', padding: '12px', borderRadius: '16px' }}>
              <TrendingDown size={24} />
            </div>
            <span className="status-pill danger">Critical</span>
          </div>
          <div className="flex-col" style={{ gap: '4px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>HẾT HÀNG</span>
            <h2 style={{ fontSize: '32px', fontWeight: '900', color: 'var(--color-danger)', marginTop: '8px' }}>
              {outOfStock} <span style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>/ {totalItems}</span>
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-danger)', marginTop: '8px', fontWeight: '700' }}>Cần nhập hàng khẩn cấp</p>
          </div>
        </div>

        <div className="card-premium animate-reveal delay-3" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-accent)', padding: '12px', borderRadius: '16px' }}>
              <Calendar size={24} />
            </div>
            <span className="status-pill warning">Expiring</span>
          </div>
          <div className="flex-col" style={{ gap: '4px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>SẮP HẾT HẠN</span>
            <h2 style={{ fontSize: '32px', fontWeight: '900', color: 'var(--color-text-primary)', marginTop: '8px' }}>
              {expiringSoonList.length}
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '8px', fontWeight: '600' }}>Trong vòng 30 ngày tới</p>
          </div>
        </div>

        <div className="card-premium animate-reveal delay-4" style={{ background: 'var(--color-bg-dark)', padding: '32px', color: 'white' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: '12px', borderRadius: '16px' }}>
              <AlertTriangle size={24} />
            </div>
            <span className="status-pill premium">Expired</span>
          </div>
          <div className="flex-col" style={{ gap: '4px' }}>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>LÔ HÀNG QUÁ HẠN</span>
            <h2 style={{ fontSize: '32px', fontWeight: '900', color: 'white', marginTop: '8px' }}>
              {expiredCount}
            </h2>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '8px', fontWeight: '600' }}>Chờ xử lý thanh lý/tiêu hủy</p>
          </div>
        </div>

      </div>

      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Inventory Table - Bento Item */}
        <div className="card-premium animate-reveal delay-5" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Package size={24} color="var(--color-primary)" /> Tình trạng tồn kho sản phẩm
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>Danh sách chi tiết hàng hóa theo đơn vị SKU</p>
            </div>
          </div>
          
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm / SKU</th>
                <th>Danh mục</th>
                <th>Tồn kho hiện tại</th>
                <th style={{ textAlign: 'right' }}>Dự báo DOI</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p: any, idx: number) => (
                <tr key={p.id} className="animate-reveal" style={{ animationDelay: `${0.05 * idx}s` }}>
                  <td>
                    <div className="flex-col">
                      <span style={{ fontWeight: '800', color: 'var(--color-text-primary)' }}>{p.name}</span>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: '700' }}>{p.sku}</span>
                    </div>
                  </td>
                  <td>
                    <span className="status-pill premium" style={{ background: '#f8fafc', color: 'var(--color-text-primary)', border: '1px solid #e2e8f0' }}>
                      {p.category?.name || "Chưa phân loại"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: '18px', fontWeight: '900', color: p.stock <= 20 ? 'var(--color-danger)' : 'var(--color-text-primary)' }}>
                        {p.stock} <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '700' }}>{p.unit}</span>
                      </span>
                      {p.stock <= 20 && (
                        <span className="status-pill danger" style={{ fontSize: '10px', padding: '2px 8px' }}>THẤP</span>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '14px', color: 'var(--color-text-muted)', fontWeight: '700' }}>-- ngày</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Alerts Sidebar Bento */}
        <div className="flex-col" style={{ gap: '24px' }}>
          
          {/* Low Stock Alerts */}
          <div className="card-premium animate-reveal delay-6" style={{ background: 'white', padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <AlertTriangle size={20} color="var(--color-danger)" /> Cảnh báo tồn kho
            </h3>
            <div className="flex-col" style={{ gap: '16px' }}>
              {lowStockAlerts.length > 0 ? (
                lowStockAlerts.map((alert: any, idx: number) => (
                  <div key={idx} style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)', borderRadius: '16px' }}>
                    <div style={{ fontWeight: '800', color: 'var(--color-text-primary)', fontSize: '14px' }}>{alert.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-danger)', fontWeight: '700', marginTop: '4px' }}>
                      Còn lại {alert.quantity}kg — Dưới mức an toàn
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px', fontWeight: '600', background: '#f8fafc', borderRadius: '16px' }}>
                  Hệ thống ổn định
                </div>
              )}
            </div>
          </div>

          {/* Expiring Soon */}
          <div className="card-premium animate-reveal delay-7" style={{ background: 'white', padding: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <History size={20} color="var(--color-accent)" /> Sắp hết hạn
            </h3>
            <div className="flex-col" style={{ gap: '16px' }}>
              {expiringSoonList.length > 0 ? (
                expiringSoonList.map((batch: any, idx: number) => (
                  <div key={idx} style={{ padding: '16px', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.1)', borderRadius: '16px' }}>
                    <div style={{ fontWeight: '800', color: 'var(--color-text-primary)', fontSize: '14px' }}>{batch.product}</div>
                    <div className="flex justify-between items-center" style={{ marginTop: '8px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: '800' }}>
                        Hết hạn trong {formatDistanceToNow(new Date(batch.expiryDate), { locale: vi })}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: '900', color: 'var(--color-text-primary)' }}>{batch.quantity}kg</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '14px', fontWeight: '600', background: '#f8fafc', borderRadius: '16px' }}>
                  Không có lô hàng sắp hết hạn
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
