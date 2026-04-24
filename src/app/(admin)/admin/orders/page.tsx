import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  Package, 
  Search, 
  Filter, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Truck,
  CreditCard,
  User,
  Calendar,
  ChevronRight,
  MoreVertical,
  Activity
} from "lucide-react";
import Link from "next/link";

export default async function AdminOrdersListPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: { include: { product: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return { bg: '#f0fdf4', text: '#14532d', border: '#dcfce7' };
      case 'SHIPPING': return { bg: '#eff6ff', text: '#1d4ed8', border: '#dbeafe' };
      case 'PENDING_PAYMENT': return { bg: '#fffbeb', text: '#d97706', border: '#fef3c7' };
      case 'COMPLETED': return { bg: '#f0fdf4', text: '#14532d', border: '#dcfce7' };
      case 'CANCELLED': return { bg: '#fef2f2', text: '#b91c1c', border: '#fee2e2' };
      default: return { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return 'Đã Thanh Toán';
      case 'SHIPPING': return 'Đang Giao';
      case 'PENDING_PAYMENT': return 'Chờ Thanh Toán';
      case 'COMPLETED': return 'Hoàn Tất';
      case 'CANCELLED': return 'Đã Hủy';
      default: return status;
    }
  };

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f1f5f9', color: '#475569', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Quản Lý Giao Dịch</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Lịch Sử <span style={{ color: '#14532d' }}>Đơn Hàng</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={16} className="text-accent" /> Theo dõi và xử lý toàn bộ luồng đơn hàng vật lý và kỹ thuật số.
          </p>
        </div>

        <div className="flex-row" style={{ gap: '12px' }}>
           <div className="card-premium" style={{ padding: '8px 16px', background: 'white', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #e2e8f0' }}>
              <Search size={16} className="text-slate-400" />
              <input 
                placeholder="Tìm mã đơn, khách hàng..." 
                style={{ border: 'none', outline: 'none', fontSize: '13px', fontWeight: '600', width: '200px' }}
              />
           </div>
           <button className="card-premium" style={{ padding: '10px 20px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <Filter size={16} />
              <span style={{ fontSize: '13px', fontWeight: '800' }}>BỘ LỌC</span>
           </button>
        </div>
      </div>

      {/* Orders Ledger */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#475569', textTransform: 'uppercase' }}>Danh Sách Đơn Hàng Gần Đây</h3>
           <div className="flex-row" style={{ gap: '12px' }}>
              <div className="flex-row" style={{ gap: '8px', background: 'white', padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                 <Activity size={14} className="text-accent" />
                 <span style={{ fontSize: '11px', fontWeight: '800', color: '#0f172a' }}>{orders.length} Đơn hàng</span>
              </div>
           </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đơn Hàng</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Khách Hàng</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Sản Phẩm</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Giá Trị</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'center' }}>Trạng Thái</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {orders.map(order => {
                const statusStyle = getStatusColor(order.status);
                return (
                  <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="hover:bg-slate-50 transition-colors">
                    <td style={{ padding: '20px 32px' }}>
                      <div className="flex-col">
                         <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>#{order.orderNumber}</span>
                         <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{order.createdAt.toLocaleDateString("vi-VN")}</span>
                      </div>
                    </td>
                    <td style={{ padding: '20px 32px' }}>
                      <div className="flex-row" style={{ gap: '12px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '900', color: '#14532d' }}>
                          {order.user.name?.slice(0, 2).toUpperCase() || 'CU'}
                        </div>
                        <div className="flex-col">
                          <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{order.user.name || "Khách Vãng Lai"}</span>
                          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '500' }}>{order.user.phone || "N/A"}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '20px 32px' }}>
                       <div className="flex-row" style={{ gap: '6px' }}>
                          <span style={{ fontSize: '13px', fontWeight: '800', color: '#475569' }}>
                             {order.items.length} mặt hàng
                          </span>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                             ({order.items.reduce((s, i) => s + i.quantity, 0)} sp)
                          </span>
                       </div>
                    </td>
                    <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                       <span style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a' }}>
                          {Number(order.finalAmount).toLocaleString()}
                          <span style={{ fontSize: '10px', marginLeft: '2px', opacity: 0.6 }}>₫</span>
                       </span>
                    </td>
                    <td style={{ padding: '20px 32px' }}>
                      <div className="flex-row" style={{ justifyContent: 'center' }}>
                         <span style={{ 
                           display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', 
                           fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px',
                           background: statusStyle.bg,
                           color: statusStyle.text,
                           border: `1px solid ${statusStyle.border}`
                         }}>
                           {getStatusLabel(order.status)}
                         </span>
                      </div>
                    </td>
                    <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                       <Link 
                         href={`/admin/orders/${order.id}`}
                         style={{ 
                           display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', 
                           background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px',
                           fontSize: '11px', fontWeight: '800', color: '#14532d', textDecoration: 'none',
                           transition: 'all 0.2s'
                         }}
                         className="hover-lift"
                       >
                          CHI TIẾT
                          <ChevronRight size={14} />
                       </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
