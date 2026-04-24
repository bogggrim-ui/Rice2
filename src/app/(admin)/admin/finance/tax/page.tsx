import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { 
  FileText, 
  Download, 
  TrendingDown, 
  Users, 
  PieChart, 
  Calendar,
  ShieldCheck,
  Activity,
  ArrowDownCircle
} from "lucide-react";

export default async function TaxDashboardPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const taxRequests = await prisma.payoutRequest.findMany({
    where: { taxAmount: { gt: 0 } },
    include: { user: true },
    orderBy: { createdAt: "desc" }
  });

  const totalWithheld = taxRequests.reduce((acc: number, curr: any) => acc + Number(curr.taxAmount), 0);
  const totalVolume = taxRequests.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#fef2f2', color: '#ef4444', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Tuân Thủ Thuế Vụ</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Báo Cáo <span style={{ color: '#14532d' }}>Thuế TNCN (10%)</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} className="text-accent" /> Quản lý các khoản khấu trừ thuế từ đối tác có thu nhập vượt ngưỡng 2,000,000 VNĐ.
          </p>
        </div>

        <button className="btn-primary" style={{ padding: '14px 28px', display: 'flex', alignItems: 'center', gap: '10px' }}>
           <Download size={20} />
           Xuất Dữ Liệu (CSV)
        </button>
      </div>

      {/* Summary Stat Grid */}
      <div className="dashboard-grid">
         <div className="col-4">
            <div className="card-premium" style={{ background: '#fef2f2', border: '1px solid #fee2e2' }}>
               <div className="justify-between">
                  <div className="flex-col">
                     <span style={{ fontSize: '11px', fontWeight: '800', color: '#ef4444', textTransform: 'uppercase' }}>Tổng Thuế Khấu Trừ</span>
                     <p style={{ fontSize: '28px', fontWeight: '900', color: '#ef4444', marginTop: '4px' }}>
                        {totalWithheld.toLocaleString()} <span style={{ fontSize: '14px' }}>₫</span>
                     </p>
                  </div>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                     <TrendingDown size={24} />
                  </div>
               </div>
            </div>
         </div>
         <div className="col-4">
            <div className="card-premium">
               <div className="justify-between">
                  <div className="flex-col">
                     <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tổng Doanh Số Rút Tiền</span>
                     <p style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a', marginTop: '4px' }}>
                        {totalVolume.toLocaleString()} <span style={{ fontSize: '14px' }}>₫</span>
                     </p>
                  </div>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                     <FileText size={24} />
                  </div>
               </div>
            </div>
         </div>
         <div className="col-4">
            <div className="card-premium">
               <div className="justify-between">
                  <div className="flex-col">
                     <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đối Tác Chịu Thuế</span>
                     <p style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a', marginTop: '4px' }}>
                        {taxRequests.length} <span style={{ fontSize: '14px', color: '#94a3b8' }}>Người</span>
                     </p>
                  </div>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                     <Users size={24} />
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Details Ledger */}
      <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nhật Ký Khấu Trừ Thuế</h3>
           <div className="flex-row" style={{ gap: '12px' }}>
              <Calendar size={16} className="text-slate-300" />
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748b' }}>Toàn bộ thời gian</span>
           </div>
        </div>

        {taxRequests.length === 0 ? (
          <div style={{ padding: '100px', textAlign: 'center' }}>
            <PieChart size={64} className="text-slate-100" style={{ marginBottom: '24px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#64748b' }}>Chưa phát sinh dữ liệu thuế</h3>
            <p style={{ color: '#94a3b8', marginTop: '8px' }}>Hệ thống sẽ tự động ghi nhận khi đối tác rút trên 2 triệu đồng.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Thời Gian</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Đối Tác</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Tiền Rút</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#ef4444', textTransform: 'uppercase' }}>Thuế TNCN (10%)</th>
                  <th style={{ padding: '20px 32px', fontSize: '11px', fontWeight: '800', color: '#0284c7', textTransform: 'uppercase' }}>Thực Nhận</th>
                </tr>
              </thead>
              <tbody style={{ background: 'white' }}>
                {taxRequests.map((req: any) => (
                  <tr key={req.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '24px 32px' }}>
                      <div className="flex-col">
                         <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{new Date(req.createdAt).toLocaleDateString('vi-VN')}</span>
                         <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(req.createdAt).toLocaleTimeString('vi-VN')}</span>
                      </div>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <div className="flex-col">
                         <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{req.user.name}</span>
                         <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>CCCD: {req.user.kycIdNumber || "N/A"}</span>
                      </div>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '800', color: '#475569' }}>{Number(req.amount).toLocaleString()}₫</span>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <div className="flex-row" style={{ gap: '6px' }}>
                        <ArrowDownCircle size={14} className="text-red-500" />
                        <span style={{ fontSize: '16px', fontWeight: '900', color: '#ef4444' }}>-{Number(req.taxAmount).toLocaleString()}₫</span>
                      </div>
                    </td>
                    <td style={{ padding: '24px 32px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '900', color: '#14532d' }}>{Number(req.netAmount).toLocaleString()}₫</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Financial Disclaimer */}
      <div className="card-premium" style={{ background: '#f8fafc', borderStyle: 'dashed', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
         <p style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} /> Các khoản thuế được tự động tính toán dựa trên quy định hiện hành của Bộ Tài Chính Việt Nam.
         </p>
      </div>
    </div>
  );
}

export const runtime = 'edge';
