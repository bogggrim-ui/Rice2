
import { SupportService } from "@/application/services/SupportService";
import { 
  HelpCircle, 
  MessageSquare, 
  FileText, 
  Search,
  ChevronRight,
  LifeBuoy,
  Clock,
  AlertCircle,
  Tag
} from "lucide-react";
import Link from "next/link";

const supportService = new SupportService();

export default async function AdminSupportPage() {
  const tickets = await supportService.getAllTickets();

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="justify-between items-end">
        <div className="flex-col" style={{ gap: '8px' }}>
           <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Quản Lý Hỗ Trợ</h1>
           <p style={{ color: '#64748b', fontWeight: '500' }}>Tất cả các yêu cầu hỗ trợ từ đại lý và cộng tác viên.</p>
        </div>
      </div>

      <div className="dashboard-grid">
         <div className="col-12">
            <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
               <div style={{ padding: '24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="flex-row" style={{ gap: '12px' }}>
                     <MessageSquare size={20} className="text-accent" />
                     <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Danh Sách Ticket ({tickets.length})</h3>
                  </div>
               </div>

               <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                     <thead>
                        <tr style={{ background: '#f8fafc' }}>
                           <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Trạng Thái</th>
                           <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Người Gửi</th>
                           <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chủ Đề</th>
                           <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mức Độ</th>
                           <th style={{ padding: '16px 24px', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Ngày Tạo</th>
                           <th style={{ padding: '16px 24px' }}></th>
                        </tr>
                     </thead>
                     <tbody>
                        {tickets.length === 0 ? (
                           <tr>
                              <td colSpan={6} style={{ padding: '64px', textAlign: 'center', color: '#94a3b8' }}>
                                 <LifeBuoy size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                                 <p style={{ fontWeight: '800', textTransform: 'uppercase', fontSize: '12px' }}>Chưa có yêu cầu hỗ trợ nào</p>
                              </td>
                           </tr>
                        ) : (
                           tickets.map((ticket: any) => (
                              <tr key={ticket.id} style={{ borderBottom: '1px solid #f1f5f9' }} className="hover:bg-slate-50 transition-colors">
                                 <td style={{ padding: '20px 24px' }}>
                                    <StatusBadge status={ticket.status} />
                                 </td>
                                 <td style={{ padding: '20px 24px' }}>
                                    <div className="flex-col">
                                       <span style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a' }}>{ticket.user.name}</span>
                                       <span style={{ fontSize: '11px', color: '#94a3b8' }}>{ticket.user.email}</span>
                                    </div>
                                 </td>
                                 <td style={{ padding: '20px 24px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>{ticket.subject}</span>
                                 </td>
                                 <td style={{ padding: '20px 24px' }}>
                                    <PriorityBadge priority={ticket.priority} />
                                 </td>
                                 <td style={{ padding: '20px 24px' }}>
                                    <div className="flex-row" style={{ gap: '8px', color: '#64748b' }}>
                                       <Clock size={14} />
                                       <span style={{ fontSize: '13px' }}>{new Date(ticket.createdAt).toLocaleDateString("vi-VN")}</span>
                                    </div>
                                 </td>
                                 <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                    <Link 
                                       href={`/admin/support/${ticket.id}`}
                                       style={{ 
                                          padding: '8px 16px', borderRadius: '8px', background: '#f1f5f9', 
                                          color: '#475569', fontSize: '12px', fontWeight: '800', 
                                          textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '8px' 
                                       }}
                                    >
                                       CHI TIẾT <ChevronRight size={14} />
                                    </Link>
                                 </td>
                              </tr>
                           ))
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
   const styles: any = {
      OPEN: { bg: '#fffbeb', text: '#d97706', border: '#fde68a' },
      IN_PROGRESS: { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' },
      RESOLVED: { bg: '#f0fdf4', text: '#16a34a', border: '#dcfce7' },
      CLOSED: { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' },
   };
   const s = styles[status] || styles.OPEN;
   return (
      <span style={{ 
         padding: '4px 10px', borderRadius: '99px', fontSize: '10px', fontWeight: '800', 
         background: s.bg, color: s.text, border: `1px solid ${s.border}`, textTransform: 'uppercase' 
      }}>
         {status}
      </span>
   );
}

function PriorityBadge({ priority }: { priority: string }) {
   const styles: any = {
      LOW: { color: '#94a3b8' },
      MEDIUM: { color: '#2563eb' },
      HIGH: { color: '#d97706' },
      URGENT: { color: '#dc2626' },
   };
   const s = styles[priority] || styles.LOW;
   return (
      <div className="flex-row" style={{ gap: '6px', alignItems: 'center' }}>
         <AlertCircle size={14} style={{ color: s.color }} />
         <span style={{ fontSize: '12px', fontWeight: '800', color: s.color }}>{priority}</span>
      </div>
   );
}
