import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { 
  Settings, 
  Percent, 
  Wallet, 
  Bell, 
  ShieldCheck, 
  Save, 
  RotateCcw,
  Zap,
  TrendingUp,
  AlertTriangle,
  History,
  FileText
} from "lucide-react";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  return (
    <div className="flex-col" style={{ gap: '40px' }}>
      {/* Header Section */}
      <div className="justify-between">
        <div className="flex-col" style={{ gap: '8px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Cài Đặt Chính Sách</h1>
          <p style={{ color: '#64748b', fontWeight: '500' }}>Cấu hình quy tắc vận hành, cơ cấu hoa hồng và các thiết lập tuân thủ toàn mạng lưới.</p>
        </div>
        
        <div className="flex-row" style={{ gap: '12px' }}>
           <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}>
             <RotateCcw size={18} />
             Hủy Thay Đổi
           </button>
           <button className="btn-primary" style={{ padding: '12px 24px' }}>
             <Save size={18} />
             Lưu Cấu Hình
           </button>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Main Settings Column */}
        <div className="col-8">
          <div className="flex-col" style={{ gap: '32px' }}>
            {/* Commission Tiers Card */}
            <div className="card-premium">
               <div className="flex-row" style={{ gap: '12px', marginBottom: '12px' }}>
                  <TrendingUp size={24} className="text-accent" />
                  <h3 style={{ fontSize: '20px', fontWeight: '900' }}>Phân Hạng Hoa Hồng Đại Lý</h3>
               </div>
               <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>Điều chỉnh tỷ lệ chiết khấu được phân phối trên toàn mạng lưới dựa trên hiệu suất.</p>

               <div className="flex-col" style={{ gap: '16px' }}>
                  <TierRow label="Bronze Node" sublabel="Cấp Độ Cơ Bản" icon="🥉" value={5.0} />
                  <TierRow label="Silver Node" sublabel="Cấp Độ Tăng Tốc" icon="🥈" value={10.0} />
                  <TierRow label="Gold Node" sublabel="Cấp Độ Cao Cấp" icon="🥇" value={15.0} color="#d97706" />
                  <TierRow label="Diamond Node" sublabel="Cấp Độ Đỉnh Cao" icon="💎" value={22.0} color="#0284c7" />
               </div>
            </div>

            {/* Payout Constraints */}
            <div className="card-premium">
               <div className="justify-between" style={{ marginBottom: '12px' }}>
                  <div className="flex-row" style={{ gap: '12px' }}>
                     <h3 style={{ fontSize: '20px', fontWeight: '900' }}>Ràng Buộc Thanh Toán</h3>
                  </div>
                  <div className="badge-alert" style={{ background: '#fef2f2', color: '#ef4444' }}>
                     <AlertTriangle size={12} style={{ marginRight: '4px' }} />
                     Giới Hạn Nguy Cấp
                  </div>
               </div>
               <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>Thiết lập hạn mức tối đa và ngưỡng tối thiểu để đảm bảo an toàn tài chính.</p>

               <div className="stat-grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                     <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '16px', display: 'block' }}>Hạn mức chi trả tối đa</label>
                     <div className="justify-between" style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '20px', fontWeight: '900' }}>25</span>
                        <span style={{ fontWeight: '800', color: '#cbd5e1' }}>%</span>
                     </div>
                     <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '12px' }}>Giới hạn tuyệt đối trên tổng hoa hồng cho mỗi giao dịch.</p>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                     <label style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '16px', display: 'block' }}>Ngưỡng giải ngân tối thiểu</label>
                     <div className="justify-between" style={{ background: 'white', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontWeight: '800', color: '#cbd5e1' }}>$</span>
                        <span style={{ fontSize: '20px', fontWeight: '900' }}>150</span>
                     </div>
                     <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '12px' }}>Giá trị tích lũy tối thiểu để kích hoạt lệnh rút tiền.</p>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Sidebar Settings Column */}
        <div className="col-4">
          <div className="flex-col" style={{ gap: '32px' }}>
            {/* Taxation Card */}
            <div className="card-premium">
               <div className="flex-row" style={{ gap: '12px', marginBottom: '24px' }}>
                  <div style={{ padding: '8px', background: '#14532d', color: 'white', borderRadius: '8px' }}>
                    <ShieldCheck size={20} />
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: '900' }}>Thuế & VAT</h3>
               </div>

               <div className="flex-col" style={{ gap: '20px' }}>
                  <div className="justify-between">
                     <span style={{ fontSize: '13px', fontWeight: '700', color: '#475569' }}>Kích hoạt tính Thuế toàn cầu</span>
                     <div style={{ width: '40px', height: '22px', background: '#14532d', borderRadius: '20px', position: 'relative' }}>
                        <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', right: '3px', top: '3px' }} />
                     </div>
                  </div>

                  <div className="flex-col" style={{ gap: '8px' }}>
                     <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Mức VAT mặc định</label>
                     <div className="justify-between" style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontWeight: '900' }}>20</span>
                        <span style={{ color: '#94a3b8', fontWeight: '800' }}>%</span>
                     </div>
                  </div>

                  <div className="flex-col" style={{ gap: '8px' }}>
                     <label style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Khu vực áp dụng</label>
                     <div className="justify-between" style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '13px', fontWeight: '700' }}>Tiêu chuẩn Châu Âu</span>
                        <Settings size={14} className="text-slate-300" />
                     </div>
                  </div>
               </div>
            </div>

            {/* Audit Log Card */}
            <div className="card-premium" style={{ background: '#f1f5f9', border: 'none' }}>
               <h3 style={{ fontSize: '13px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px' }}>Điều Chỉnh Gần Đây</h3>
               
               <div className="flex-col" style={{ gap: '20px' }}>
                  <AuditItem title="Giảm giới hạn chi trả tối đa" user="Admin: J. Doe" time="2 giờ trước" />
                  <AuditItem title="Cập nhật thuế VAT lên 20%" user="Hệ thống tự động" time="Hôm qua" />
               </div>

               <button style={{ 
                 width: '100%', marginTop: '32px', padding: '12px', background: 'transparent', border: 'none', 
                 color: '#14532d', fontWeight: '800', fontSize: '13px', cursor: 'pointer' 
               }}>Xem Nhật Ký Đầy Đủ</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TierRow({ label, sublabel, icon, value, color }: any) {
  return (
    <div style={{ background: '#f8fafc', padding: '16px 24px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
      <div className="justify-between">
        <div className="flex-row" style={{ gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', border: '1px solid #e2e8f0' }}>
            {icon}
          </div>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{label}</h4>
            <p style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>{sublabel}</p>
          </div>
        </div>
        
        <div className="flex-row" style={{ gap: '24px' }}>
           <div style={{ width: '160px', height: '6px', background: '#e2e8f0', borderRadius: '10px', position: 'relative' }}>
              <div style={{ width: `${(value/30)*100}%`, height: '100%', background: color || '#14532d', borderRadius: '10px', position: 'relative' }}>
                <div style={{ width: '12px', height: '12px', background: color || '#14532d', border: '2px solid white', borderRadius: '50%', position: 'absolute', right: '-6px', top: '-3px' }} />
              </div>
           </div>
           <div style={{ background: 'white', padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontWeight: '900', fontSize: '14px' }}>{value.toFixed(1)}</span>
              <span style={{ fontWeight: '700', color: '#cbd5e1', fontSize: '12px' }}>%</span>
           </div>
        </div>
      </div>
    </div>
  );
}

function AuditItem({ title, user, time }: any) {
  return (
    <div className="flex-row" style={{ gap: '16px', alignItems: 'flex-start' }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Zap size={14} className="text-accent" />
      </div>
      <div>
        <h5 style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>{title}</h5>
        <p style={{ fontSize: '11px', color: '#64748b' }}>{user} • {time}</p>
      </div>
    </div>
  );
}

export const runtime = 'edge';
