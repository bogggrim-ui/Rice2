import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  TrendingUp, 
  Users, 
  FileText, 
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Layers,
  ArrowRight
} from "lucide-react";

export default async function AdminCommissionsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const commissions = await prisma.commission.findMany({
    include: {
      user: true,
      order: { include: { user: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const totalCommissions = commissions.reduce((sum, c) => sum + Number(c.amount), 0);
  const pendingCount = commissions.filter(c => c.status === "PENDING").length;

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f1f5f9', color: '#475569', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Sổ Cái Tài Chính</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Dòng Tiền <span style={{ color: '#14532d' }}>Hoa Hồng</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} className="text-accent" /> Quản lý các giao thức phân bổ hoa hồng đa tầng trên toàn mạng lưới.
          </p>
        </div>

        <div className="flex-row" style={{ gap: '16px' }}>
           <div className="card-premium" style={{ padding: '20px 32px', background: '#f8fafc', borderBottom: '4px solid #14532d' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Tổng Chi Trả</span>
              <div className="flex-row" style={{ alignItems: 'flex-end', gap: '4px' }}>
                 <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>{totalCommissions.toLocaleString()}</p>
                 <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', marginBottom: '4px' }}>₫</span>
              </div>
           </div>
           <div className="card-premium" style={{ padding: '20px 32px', background: '#fffbeb', borderBottom: '4px solid #d97706' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#92400e', textTransform: 'uppercase', letterSpacing: '1px' }}>Chờ Duyệt</span>
              <div className="flex-row" style={{ alignItems: 'center', gap: '10px' }}>
                 <p style={{ fontSize: '24px', fontWeight: '900', color: '#92400e' }}>{pendingCount}</p>
                 <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#d97706', animation: 'pulse 2s infinite' }} />
              </div>
           </div>
        </div>
      </div>

      {/* Main Ledger */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div className="flex-row" style={{ gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', color: '#14532d' }}>
                 <Layers size={20} />
              </div>
              <div className="flex-col">
                 <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Nhật Ký Phân Bổ Doanh Thu</h3>
                 <span style={{ fontSize: '10px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Theo dõi phân phối hoa hồng thời gian thực</span>
              </div>
           </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Thời Gian</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Người Thụ Hưởng</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'center' }}>Cấp Độ</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Nguồn Đơn</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Giá Trị</th>
                <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'center' }}>Trạng Thái</th>
              </tr>
            </thead>
            <tbody style={{ background: 'white' }}>
              {commissions.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="hover:bg-slate-50 transition-colors">
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-col">
                       <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{c.createdAt.toLocaleDateString("vi-VN")}</span>
                       <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{c.createdAt.toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-row" style={{ gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '900', color: '#14532d' }}>
                        {(c.user.name || "User").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-col">
                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{c.user.name || "Người dùng"}</span>
                        <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '500' }}>{c.user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px', textAlign: 'center' }}>
                    <span style={{ 
                      background: '#f0fdf4', color: '#14532d', border: '1px solid #dcfce7',
                      fontSize: '10px', fontWeight: '900', padding: '4px 10px', borderRadius: '6px'
                    }}>
                      TẦNG F{c.level}
                    </span>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-col">
                       <div className="flex-row" style={{ gap: '6px', color: '#14532d', fontWeight: '800', fontSize: '12px' }}>
                          <span>#{c.order.orderNumber}</span>
                          <ArrowUpRight size={12} />
                       </div>
                       <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '600' }}>Nguồn: {c.order.user.name || "Khách hàng"}</span>
                    </div>
                  </td>
                  <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                     <span style={{ fontSize: '16px', fontWeight: '900', color: '#166534' }}>
                        +{Number(c.amount).toLocaleString()}
                        <span style={{ fontSize: '10px', marginLeft: '2px', opacity: 0.6 }}>₫</span>
                     </span>
                  </td>
                  <td style={{ padding: '20px 32px' }}>
                    <div className="flex-row" style={{ justifyContent: 'center' }}>
                       <span style={{ 
                         display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', 
                         fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px',
                         background: c.status === 'PENDING' ? '#fffbeb' : '#f0fdf4',
                         color: c.status === 'PENDING' ? '#d97706' : '#14532d',
                         border: `1px solid ${c.status === 'PENDING' ? '#fde68a' : '#dcfce7'}`
                       }}>
                         {c.status === 'PENDING' ? (
                           <>
                             <Clock size={12} />
                             Chờ Duyệt
                           </>
                         ) : (
                           <>
                             <CheckCircle2 size={12} />
                             Đã Cộng Ví
                           </>
                         )}
                       </span>
                    </div>
                  </td>
                </tr>
              ))}
              
              {commissions.length === 0 && (
                <tr>
                   <td colSpan={6} style={{ padding: '80px', textAlign: 'center' }}>
                      <div className="flex-col" style={{ alignItems: 'center', gap: '16px', opacity: 0.3 }}>
                         <Layers size={48} />
                         <span style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}>Chưa phát sinh dữ liệu</span>
                      </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
