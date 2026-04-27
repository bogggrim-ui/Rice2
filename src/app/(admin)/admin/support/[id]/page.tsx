
import { SupportService } from "@/application/services/SupportService";
import { 
  ArrowLeft,
  User,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Shield,
  MessageCircle
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addTicketMessageAction, updateTicketStatusAction } from "@/app/actions/support";
import { auth } from "@/infrastructure/auth/auth";

const supportService = new SupportService();

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await supportService.getTicketDetails(id);
  const session = await auth();

  if (!ticket) notFound();

  return (
    <div className="flex-col" style={{ gap: '32px' }}>
      <div className="justify-between items-end">
        <div className="flex-row" style={{ gap: '24px' }}>
          <Link 
            href="/admin/support" 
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
               {/* Conversation History */}
               <div className="card-premium" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px', minHeight: '400px' }}>
                  {/* Initial Message */}
                  <div className="flex-row" style={{ gap: '16px' }}>
                     <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                        <User size={20} />
                     </div>
                     <div className="flex-col" style={{ flex: 1, gap: '8px' }}>
                        <div className="justify-between">
                           <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>{ticket.user.name} <span style={{ fontWeight: '500', color: '#94a3b8' }}>(Khách hàng)</span></span>
                           <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(ticket.createdAt).toLocaleString("vi-VN")}</span>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '0 20px 20px 20px', border: '1px solid #f1f5f9', fontSize: '15px', color: '#334155', lineHeight: '1.6' }}>
                           {ticket.message}
                        </div>
                     </div>
                  </div>

                  {ticket.messages.map((msg: any) => (
                     <div key={msg.id} className="flex-row" style={{ gap: '16px', flexDirection: msg.isAdmin ? 'row-reverse' : 'row' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: msg.isAdmin ? '#f0fdf4' : '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: msg.isAdmin ? '#14532d' : '#64748b' }}>
                           {msg.isAdmin ? <Shield size={20} /> : <User size={20} />}
                        </div>
                        <div className="flex-col" style={{ flex: 1, gap: '8px', alignItems: msg.isAdmin ? 'flex-end' : 'flex-start' }}>
                           <div className="justify-between" style={{ width: '100%', flexDirection: msg.isAdmin ? 'row-reverse' : 'row' }}>
                              <span style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a' }}>
                                 {msg.isAdmin ? 'Quản trị viên' : ticket.user.name}
                              </span>
                              <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(msg.createdAt).toLocaleString("vi-VN")}</span>
                           </div>
                           <div style={{ 
                              background: msg.isAdmin ? '#14532d' : '#f8fafc', 
                              color: msg.isAdmin ? 'white' : '#334155',
                              padding: '20px', 
                              borderRadius: msg.isAdmin ? '20px 0 20px 20px' : '0 20px 20px 20px', 
                              border: msg.isAdmin ? 'none' : '1px solid #f1f5f9', 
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

               {/* Reply Form */}
               <div className="card-premium" style={{ padding: '24px' }}>
                  <form action={addTicketMessageAction} className="flex-col" style={{ gap: '16px' }}>
                     <input type="hidden" name="ticketId" value={ticket.id} />
                     <input type="hidden" name="isAdmin" value="true" />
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
                     <div className="justify-between">
                        <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500' }}>Khách hàng sẽ nhận được thông báo qua email và hệ thống.</span>
                        <button type="submit" className="btn-primary" style={{ padding: '12px 32px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                           GỬI PHẢN HỒI <Send size={16} />
                        </button>
                     </div>
                  </form>
               </div>
            </div>
         </div>

         <div className="col-4">
            <div className="flex-col" style={{ gap: '24px' }}>
               {/* Quick Actions */}
               <div className="card-premium" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Trạng Thái Ticket</h3>
                  <form action={updateTicketStatusAction} className="flex-col" style={{ gap: '16px' }}>
                     <input type="hidden" name="ticketId" value={ticket.id} />
                     <div className="flex-col" style={{ gap: '8px' }}>
                        <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Chuyển trạng thái sang:</label>
                        <select 
                           name="status"
                           defaultValue={ticket.status}
                           style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'white', fontWeight: '700', outline: 'none' }}
                        >
                           <option value="OPEN">Chờ xử lý (Open)</option>
                           <option value="IN_PROGRESS">Đang xử lý (In Progress)</option>
                           <option value="RESOLVED">Đã giải quyết (Resolved)</option>
                           <option value="CLOSED">Đóng lại (Closed)</option>
                        </select>
                     </div>
                     <div className="flex-col" style={{ gap: '8px' }}>
                        <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Ghi chú nội bộ:</label>
                        <textarea 
                           name="adminNote"
                           defaultValue={ticket.adminNote || ""}
                           placeholder="Ghi chú riêng cho quản trị viên..."
                           style={{ width: '100%', height: '80px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'white', fontSize: '13px', outline: 'none' }}
                        />
                     </div>
                     <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <CheckCircle2 size={18} /> CẬP NHẬT TRẠNG THÁI
                     </button>
                  </form>
               </div>

               {/* Info Sidebar */}
               <div className="card-premium" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', textTransform: 'uppercase', marginBottom: '20px' }}>Thông Tin Khách Hàng</h3>
                  <div className="flex-col" style={{ gap: '20px' }}>
                     <div className="flex-row" style={{ gap: '16px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
                           <User size={24} />
                        </div>
                        <div className="flex-col">
                           <span style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{ticket.user.name}</span>
                           <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500' }}>{ticket.user.role}</span>
                        </div>
                     </div>
                     <div style={{ height: '1px', background: '#f1f5f9' }} />
                     <div className="flex-col" style={{ gap: '12px' }}>
                        <div className="justify-between">
                           <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mức Độ Ưu Tiên</span>
                           <PriorityBadge priority={ticket.priority} />
                        </div>
                        <div className="justify-between">
                           <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Danh Mục</span>
                           <span style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a' }}>{ticket.category || "General"}</span>
                        </div>
                     </div>
                  </div>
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
         padding: '4px 12px', borderRadius: '99px', fontSize: '10px', fontWeight: '800', 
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
