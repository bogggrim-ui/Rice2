import { OnboardingService } from "@/application/use-cases/OnboardingService";
import { approveKycAction } from "@/app/actions/onboarding";
import { 
  ShieldCheck, 
  UserPlus, 
  Mail, 
  Phone, 
  Hash, 
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  Fingerprint,
  Zap,
  Activity,
  FileSearch
} from "lucide-react";

const onboardingService = new OnboardingService();

export default async function AdminKycPage() {
  const pendingUsers = await onboardingService.getPendingKyc();

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <div className="flex-row">
            <span style={{ 
              background: '#f0fdf4', color: '#14532d', fontSize: '10px', fontWeight: '800', 
              padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' 
            }}>Giao Thức Định Danh</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>
            Xác Minh <span style={{ color: '#14532d' }}>Đối Tác & Đại Lý</span>
          </h1>
          <p style={{ color: '#64748b', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} className="text-accent" /> Xác minh các mắt xích mới để đảm bảo tính an toàn và minh bạch của mạng lưới.
          </p>
        </div>

        <div className="card-premium" style={{ padding: '16px 24px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
           <div className="flex-col" style={{ alignItems: 'flex-end' }}>
              <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Hàng đợi chờ duyệt</span>
              <p style={{ fontSize: '24px', fontWeight: '900', color: pendingUsers.length > 0 ? '#ef4444' : '#14532d' }}>{pendingUsers.length}</p>
           </div>
        </div>
      </div>

      {/* Main Queue */}
      <div className="flex-col" style={{ gap: '24px' }}>
        {pendingUsers.length === 0 ? (
          <div className="card-premium" style={{ padding: '100px', textAlign: 'center', borderStyle: 'dashed' }}>
             <CheckCircle2 size={64} className="text-slate-100" style={{ marginBottom: '24px' }} />
             <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#64748b' }}>Hàng đợi hiện đang trống</h3>
             <p style={{ color: '#94a3b8', marginTop: '8px' }}>Mọi yêu cầu gia nhập mạng lưới đã được xử lý xong.</p>
          </div>
        ) : (
          pendingUsers.map((u) => (
            <div key={u.id} className="card-premium" style={{ padding: '32px' }}>
               <div className="justify-between" style={{ flexWrap: 'wrap', gap: '32px' }}>
                  {/* User Profile Info */}
                  <div className="flex-row" style={{ gap: '24px', flex: 1, minWidth: '300px' }}>
                     <div style={{ position: 'relative' }}>
                        <div style={{ 
                          width: '80px', height: '80px', borderRadius: '24px', background: '#f8fafc', 
                          border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#14532d'
                        }}>
                           <UserPlus size={40} />
                        </div>
                        <div style={{ 
                          position: 'absolute', bottom: '-8px', right: '-8px', width: '32px', height: '32px', 
                          borderRadius: '10px', background: 'white', border: '1px solid #e2e8f0',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                        }}>
                           <Fingerprint size={16} />
                        </div>
                     </div>

                     <div className="flex-col" style={{ gap: '12px' }}>
                        <div className="flex-col" style={{ gap: '4px' }}>
                           <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.5px' }}>{u.name}</h3>
                           <div className="flex-row" style={{ gap: '8px' }}>
                              <span style={{ fontSize: '10px', fontWeight: '800', color: '#14532d', background: '#f0fdf4', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                                 Yêu cầu Gia Nhập
                              </span>
                              <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>ID: {u.id.slice(0, 8)}</span>
                           </div>
                        </div>

                        <div className="flex-row" style={{ gap: '24px', flexWrap: 'wrap' }}>
                           <div className="flex-row" style={{ gap: '8px' }}>
                              <Mail size={14} className="text-slate-300" />
                              <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b' }}>{u.email}</span>
                           </div>
                           <div className="flex-row" style={{ gap: '8px' }}>
                              <Phone size={14} className="text-slate-300" />
                              <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b' }}>{u.phone}</span>
                           </div>
                           <div className="flex-row" style={{ gap: '8px' }}>
                              <Hash size={14} className="text-accent" />
                              <span style={{ fontSize: '13px', fontWeight: '800', color: '#14532d' }}>
                                 CMND/CCCD: {(u as any).kycIdNumber || "CHƯA CUNG CẤP"}
                              </span>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex-row" style={{ gap: '12px', alignItems: 'center' }}>
                     <div style={{ paddingRight: '24px', marginRight: '24px', borderRight: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <span style={{ fontSize: '9px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Trạng thái tuân thủ</span>
                        <div className="flex-row" style={{ gap: '8px', marginTop: '4px' }}>
                           <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }} />
                           <span style={{ fontSize: '11px', fontWeight: '800', color: '#0284c7', textTransform: 'uppercase' }}>Đang chờ duyệt</span>
                        </div>
                     </div>

                     <div className="flex-row" style={{ gap: '12px' }}>
                        <form action={async (formData) => { "use server"; await approveKycAction(formData); }}>
                           <input type="hidden" name="userId" value={u.id} />
                           <input type="hidden" name="role" value="PARTNER" />
                           <button type="submit" className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', fontSize: '11px', fontWeight: '800' }}>
                              <Users size={16} />
                              DUYỆT ĐỐI TÁC (CTV)
                           </button>
                        </form>
                        
                        <form action={async (formData) => { "use server"; await approveKycAction(formData); }}>
                           <input type="hidden" name="userId" value={u.id} />
                           <input type="hidden" name="role" value="AGENCY" />
                           <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 20px', fontSize: '11px', fontWeight: '800' }}>
                              <Building2 size={16} />
                              DUYỆT ĐẠI LÝ
                           </button>
                        </form>
                     </div>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Compliance Advisory */}
      <div className="card-premium" style={{ background: '#f8fafc', borderLeft: '4px solid #14532d', display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
         <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d', flexShrink: 0 }}>
            <FileSearch size={28} />
         </div>
         <div className="flex-col" style={{ gap: '8px' }}>
            <h4 style={{ fontSize: '18px', fontWeight: '900', color: '#14532d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Hướng Dẫn Tuân Thủ KYC</h4>
            <p style={{ fontSize: '14px', color: '#475569', fontWeight: '500', lineHeight: '1.6' }}>
               Việc phê duyệt sẽ kích hoạt các quyền lợi hệ thống ngay lập tức. 
               <strong style={{ color: '#14532d', fontWeight: '900', marginLeft: '4px' }}>Đối tác (CTV)</strong> sẽ được tham gia vào cơ chế hoa hồng đa tầng. 
               <strong style={{ color: '#14532d', fontWeight: '900', marginLeft: '4px' }}>Đại lý</strong> sẽ được cấp quyền quản lý kho hàng và hạn mức tín dụng riêng. 
               Vui lòng đối chiếu kỹ số định danh cá nhân (CMND/CCCD) với thông tin ngân hàng trước khi xác nhận.
            </p>
         </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
