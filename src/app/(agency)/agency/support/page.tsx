
import { SupportService } from "@/application/services/SupportService";
import { auth } from "@/infrastructure/auth/auth";
import { 
  MessageSquare, 
  Plus,
  Clock,
  ChevronRight,
  LifeBuoy
} from "lucide-react";
import Link from "next/link";
import { createTicketAction } from "@/app/actions/support";

const supportService = new SupportService();

export default async function AgencySupportPage() {
  const session = await auth();
  const tickets = await supportService.getTicketsByUser(session?.user?.id || "");

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="justify-between items-end">
        <div className="flex-col" style={{ gap: '8px' }}>
           <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Hỗ Trợ Kỹ Thuật</h1>
           <p style={{ color: '#64748b', fontWeight: '500' }}>Gửi yêu cầu hỗ trợ và theo dõi tiến độ xử lý.</p>
        </div>
      </div>

      <div className="dashboard-grid">
         {/* Ticket List */}
         <div className="col-8">
            <div className="card-premium" style={{ padding: '0', overflow: 'hidden' }}>
               <div style={{ padding: '24px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <MessageSquare size={20} className="text-accent" />
                  <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Yêu Cầu Của Bạn ({tickets.length})</h3>
               </div>
               
               <div className="flex-col">
                  {tickets.length === 0 ? (
                     <div style={{ padding: '64px', textAlign: 'center', color: '#94a3b8' }}>
                        <LifeBuoy size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                        <p style={{ fontWeight: '800', textTransform: 'uppercase', fontSize: '12px' }}>Bạn chưa có yêu cầu nào</p>
                     </div>
                  ) : (
                      tickets.map((ticket: any) => (
                        <Link 
                           key={ticket.id} 
                           href={`/agency/support/${ticket.id}`}
                           className="hover:bg-slate-50 transition-colors"
                           style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                           <div className="flex-col" style={{ gap: '8px' }}>
                              <div className="flex-row" style={{ gap: '12px' }}>
                                 <StatusBadge status={ticket.status} />
                                 <span style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a' }}>{ticket.subject}</span>
                              </div>
                              <div className="flex-row" style={{ gap: '16px', color: '#94a3b8' }}>
                                 <div className="flex-row" style={{ gap: '6px' }}>
                                    <Clock size={14} />
                                    <span style={{ fontSize: '12px', fontWeight: '600' }}>{new Date(ticket.createdAt).toLocaleDateString("vi-VN")}</span>
                                 </div>
                                 <span style={{ fontSize: '12px', fontWeight: '600' }}>ID: #{ticket.id}</span>
                              </div>
                           </div>
                           <ChevronRight size={20} style={{ color: '#cbd5e1' }} />
                        </Link>
                     ))
                  )}
               </div>
            </div>
         </div>

         {/* New Ticket Form */}
         <div className="col-4">
            <div className="card-premium" style={{ padding: '24px' }}>
               <div className="flex-row" style={{ gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f0fdf4', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <Plus size={20} />
                  </div>
                  <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Tạo Yêu Cầu Mới</h3>
               </div>
               
               <form action={createTicketAction} className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-col" style={{ gap: '8px' }}>
                     <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chủ đề</label>
                     <input 
                        name="subject"
                        placeholder="Ví dụ: Lỗi thanh toán, Cần hỗ trợ kho..."
                        style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '14px', fontWeight: '600', outline: 'none' }}
                        required
                     />
                  </div>
                  <div className="flex-col" style={{ gap: '8px' }}>
                     <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mức độ ưu tiên</label>
                     <select 
                        name="priority"
                        style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '14px', fontWeight: '700', outline: 'none' }}
                     >
                        <option value="LOW">Thấp</option>
                        <option value="MEDIUM">Trung bình</option>
                        <option value="HIGH">Cao</option>
                        <option value="URGENT">Khẩn cấp</option>
                     </select>
                  </div>
                  <div className="flex-col" style={{ gap: '8px' }}>
                     <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Nội dung chi tiết</label>
                     <textarea 
                        name="message"
                        placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..."
                        style={{ width: '100%', height: '150px', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '14px', fontWeight: '500', outline: 'none', resize: 'none' }}
                        required
                     />
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', fontWeight: '900' }}>
                     GỬI YÊU CẦU
                  </button>
               </form>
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
