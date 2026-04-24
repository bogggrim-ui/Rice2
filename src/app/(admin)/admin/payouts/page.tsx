import { prisma } from "@/infrastructure/database/client";
import { approvePayoutAction, rejectPayoutAction } from "@/app/actions/finance";
import { 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  History, 
  Wallet, 
  User, 
  ArrowRight,
  ShieldCheck,
  Activity
} from "lucide-react";

export default async function AdminPayoutsPage() {
  // Find pending payout requests
  const pendingPayouts = await prisma.payoutRequest.findMany({
    where: { status: "PENDING" },
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Quản Trị Tài Chính</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Phê Duyệt <span style={{ color: '#14532d' }}>Lệnh Rút Tiền</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wallet size={16} className="text-accent" /> Đối soát và phê duyệt các yêu cầu thanh khoản từ mạng lưới đối tác.
          </p>
        </div>

        <div className="card-premium" style={{ padding: '16px 24px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
           <div className="flex-col" style={{ alignItems: 'flex-end' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Yêu cầu chờ xử lý</span>
              <p style={{ fontSize: '24px', fontWeight: '900', color: pendingPayouts.length > 0 ? '#ef4444' : '#14532d' }}>{pendingPayouts.length}</p>
           </div>
        </div>
      </div>

      {/* Requests Ledger */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
           <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sổ Cái Yêu Cầu Thanh Khoản</h3>
        </div>

        {pendingPayouts.length === 0 ? (
          <div style={{ padding: '100px', textAlign: 'center' }}>
            <ShieldCheck size={64} className="text-slate-100" style={{ marginBottom: '24px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#64748b' }}>Hệ thống đã đối soát sạch</h3>
            <p style={{ color: '#94a3b8', marginTop: '8px' }}>Mọi yêu cầu rút tiền đã được xử lý hoặc từ chối hợp lệ.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đối tác / Đại lý</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chi tiết Ngân hàng</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Giá trị giao dịch</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', textAlign: 'right' }}>Hành động phê duyệt</th>
                </tr>
              </thead>
              <tbody style={{ background: 'white' }}>
                {pendingPayouts.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '24px 32px' }}>
                      <div className="flex-row" style={{ gap: '12px' }}>
                         <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={20} className="text-slate-400" />
                         </div>
                         <div className="flex-col">
                            <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{p.user.name}</span>
                            <span style={{ fontSize: '10px', fontWeight: '900', color: '#14532d', textTransform: 'uppercase', marginTop: '2px' }}>{p.user.role}</span>
                         </div>
                      </div>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <div className="flex-col" style={{ gap: '4px' }}>
                         <span style={{ fontSize: '13px', fontWeight: '700', color: '#475569' }}>{p.user.bankName || "N/A"}</span>
                         <div className="flex-row" style={{ gap: '6px' }}>
                            <CreditCard size={12} className="text-slate-300" />
                            <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }}>{p.user.bankAccountNumber}</span>
                         </div>
                      </div>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <span style={{ fontSize: '18px', fontWeight: '900', color: '#14532d' }}>
                        {Number(p.amount).toLocaleString()} <span style={{ fontSize: '12px', opacity: 0.5 }}>₫</span>
                      </span>
                    </td>
                    <td style={{ padding: '24px 32px', textAlign: 'right' }}>
                      <div className="flex-row" style={{ gap: '12px', justifyContent: 'flex-end' }}>
                         <form action={async () => { "use server"; await rejectPayoutAction(p.id, "Thông tin không hợp lệ"); }}>
                            <button style={{ 
                              padding: '10px 16px', background: 'transparent', border: '1px solid #fee2e2', 
                              borderRadius: '8px', color: '#ef4444', fontSize: '11px', fontWeight: '800', cursor: 'pointer' 
                            }}>
                               <XCircle size={14} style={{ marginBottom: '-2px', marginRight: '6px' }} />
                               TỪ CHỐI
                            </button>
                         </form>
                         <form action={async () => { "use server"; await approvePayoutAction(p.id); }}>
                            <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '11px', fontWeight: '800' }}>
                               <CheckCircle size={14} style={{ marginBottom: '-2px', marginRight: '6px' }} />
                               PHÊ DUYỆT CHI
                            </button>
                         </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Security Disclaimer */}
      <div className="card-premium" style={{ background: '#f8fafc', borderStyle: 'dashed', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
         <p style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} /> Mọi lệnh giải ngân đều được ghi lại vào nhật ký hệ thống (Audit Log) để đối soát forensics định kỳ.
         </p>
      </div>
    </div>
  );
}

export const runtime = 'edge';
