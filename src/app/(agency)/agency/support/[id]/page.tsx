
import { SupportService } from "@/application/services/SupportService";
import { 
  ArrowLeft,
  User,
  Send,
  Shield,
  MessageCircle
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addTicketMessageAction } from "@/app/actions/support";
import { auth } from "@/infrastructure/auth/auth";

const supportService = new SupportService();

export default async function AgencyTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await supportService.getTicketDetails(id);
  const session = await auth();

  if (!ticket) notFound();
  
  // Security check: ensure user owns the ticket
  if (ticket.userId !== session?.user?.id) return notFound();

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="justify-between items-end">
        <div className="flex-row" style={{ gap: '24px' }}>
          <Link 
            href="/agency/support" 
            className="card-premium"
            style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d' }}
          >
            <ArrowLeft size={24} />
          </Link>
          <div className="flex-col" style={{ gap: '4px' }}>
             <div className="flex-row" style={{ gap: '8px' }}>
                <StatusBadge status={ticket.status} />
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>#{ticket.id}</span>
             </div>
             <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>{ticket.subject}</h1>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
         <div className="col-8">
            <div className="flex-col" style={{ gap: '24px' }}>
               <div className="card-premium" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px', minHeight: '400px' }}>
                  <div className="flex-row" style={{ gap: '16px' }}>
                     <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                        <User size={20} />
                     </div>
                     <div className="flex-col" style={{ flex: 1, gap: '8px' }}>
                        <div className="justify-between">
                           <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>Bạn</span>
                           <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(ticket.createdAt).toLocaleString("vi-VN")}</span>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '0 20px 20px 20px', border: '1px solid #f1f5f9', fontSize: '15px', color: '#334155', lineHeight: '1.6' }}>
                           {ticket.message}
                        </div>
                     </div>
                  </div>

                  {ticket.messages.map((msg: any) => (
                     <div key={msg.id} className="flex-row" style={{ gap: '16px', flexDirection: msg.isAdmin ? 'row' : 'row-reverse' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: msg.isAdmin ? '#f0fdf4' : '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: msg.isAdmin ? '#14532d' : '#64748b' }}>
                           {msg.isAdmin ? <Shield size={20} /> : <User size={20} />}
                        </div>
                        <div className="flex-col" style={{ flex: 1, gap: '8px', alignItems: msg.isAdmin ? 'flex-start' : 'flex-end' }}>
                           <div className="justify-between" style={{ width: '100%', flexDirection: msg.isAdmin ? 'row' : 'row-reverse' }}>
                              <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>
                                 {msg.isAdmin ? 'AgriSystem Support' : 'Bạn'}
                              </span>
                              <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(msg.createdAt).toLocaleString("vi-VN")}</span>
                           </div>
                           <div style={{ 
                              background: msg.isAdmin ? '#f8fafc' : '#14532d', 
                              color: msg.isAdmin ? '#334155' : 'white',
                              padding: '20px', 
                              borderRadius: msg.isAdmin ? '0 20px 20px 20px' : '20px 0 20px 20px', 
                              border: msg.isAdmin ? '1px solid #f1f5f9' : 'none', 
                              fontSize: '15px', 
                              lineHeight: '1.6',
                              maxWidth: '80%'
                           }}>
                              {msg.message}
                           </div>
                        </div>
                     </div>
                  ))}
               </div>

               {ticket.status !== 'CLOSED' && (
                  <div className="card-premium" style={{ padding: '24px' }}>
                     <form action={addTicketMessageAction} className="flex-col" style={{ gap: '16px' }}>
                        <input type="hidden" name="ticketId" value={ticket.id} />
                        <div className="flex-row" style={{ gap: '12px', alignItems: 'center' }}>
                           <MessageCircle size={20} className="text-accent" />
                           <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase' }}>Phản Hồi</h3>
                        </div>
                        <textarea 
                           name="message"
                           placeholder="Nhập nội dung phản hồi tại đây..."
                           style={{ width: '100%', minHeight: '120px', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', background: '#f8fafc', fontSize: '15px', fontWeight: '500', outline: 'none', resize: 'vertical' }}
                           required
                        />
                        <div className="justify-end">
                           <button type="submit" className="btn-primary" style={{ padding: '12px 32px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                              GỬI PHẢN HỒI <Send size={16} />
                           </button>
                        </div>
                     </form>
                  </div>
               )}
            </div>
         </div>

         <div className="col-4">
            <div className="card-premium" style={{ padding: '24px' }}>
               <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Thông Tin Hỗ Trợ</h3>
               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="justify-between">
                     <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' }}>Trạng Thái</span>
                     <StatusBadge status={ticket.status} />
                  </div>
                  <div className="justify-between">
                     <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' }}>Ngày Gửi</span>
                     <span style={{ fontSize: '13px', fontWeight: '900', color: '#0f172a' }}>{new Date(ticket.createdAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                  <div className="justify-between">
                     <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase' }}>Danh Mục</span>
                     <span style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a' }}>{ticket.category || "General"}</span>
                  </div>
               </div>
               
               {ticket.adminNote && (
                  <div style={{ marginTop: '24px', padding: '16px', background: '#fffbeb', borderRadius: '12px', border: '1px solid #fef3c7' }}>
                     <span style={{ fontSize: '10px', fontWeight: '900', color: '#d97706', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Ghi chú từ AgriSystem:</span>
                     <p style={{ fontSize: '13px', color: '#92400e', fontWeight: '500', lineHeight: '1.5' }}>{ticket.adminNote}</p>
                  </div>
               )}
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
         padding: '4px 12px', borderRadius: '99px', fontSize: '10px', fontWeight: '800', 
         background: s.bg, color: s.text, border: `1px solid ${s.border}`, textTransform: 'uppercase' 
      }}>
         {status}
      </span>
   );
}
