import React from "react";
import { FileText, Scale, CheckCircle, HelpCircle, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="flex-col" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* Header section */}
      <section style={{ 
        background: '#064e3b', 
        padding: '120px 0 80px', 
        color: 'white', 
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.1, backgroundImage: 'url("https://www.transparenttextures.com/patterns/paddy.png")' }} />
        
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
           <div className="flex-row" style={{ justifyContent: 'center', marginBottom: '24px' }}>
              <div style={{ padding: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '20px' }}>
                 <Scale size={40} />
              </div>
           </div>
           <h1 className="font-display-nexus" style={{ fontSize: '56px', fontWeight: '900', marginBottom: '16px', letterSpacing: '-2px' }}>Điều khoản Sử dụng</h1>
           <p style={{ fontSize: '18px', opacity: 0.8 }}>Quy định và cam kết khi tham gia hệ sinh thái AgriSystem.</p>
        </div>
      </section>

      {/* Content section */}
      <main style={{ maxWidth: '900px', margin: '-40px auto 100px', padding: '0 20px', position: 'relative', zIndex: 2 }}>
         <div className="card-premium" style={{ padding: '64px', background: 'white' }}>
            
            <div className="flex-col" style={{ gap: '48px' }}>
               
               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#064e3b' }}>
                     <CheckCircle size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>1. Chấp nhận điều khoản</h2>
                  </div>
                  <p style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Bằng việc đăng ký tài khoản và sử dụng dịch vụ của AgriSystem, bạn đồng ý tuân thủ các quy định và điều kiện được nêu tại đây. Nếu bạn không đồng ý với bất kỳ điều khoản nào, vui lòng ngừng sử dụng dịch vụ ngay lập tức.
                  </p>
               </div>

               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#064e3b' }}>
                     <FileText size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>2. Trách nhiệm của Đối tác</h2>
                  </div>
                  <div style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Đối tác (Đại lý, Cộng tác viên) cam kết:
                     <ul style={{ marginTop: '12px', paddingLeft: '20px' }}>
                        <li>Cung cấp thông tin đăng ký chính xác và hợp pháp.</li>
                        <li>Bảo mật thông tin đăng nhập và chịu trách nhiệm về mọi hoạt động dưới tài khoản của mình.</li>
                        <li>Không sử dụng hệ thống cho các mục đích gian lận hoặc vi phạm pháp luật.</li>
                        <li>Tuân thủ các chính sách giá và chiết khấu đã thỏa thuận.</li>
                     </ul>
                  </div>
               </div>

               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#064e3b' }}>
                     <HelpCircle size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>3. Quyền hạn của AgriSystem</h2>
                  </div>
                  <p style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Chúng tôi có quyền tạm ngừng hoặc chấm dứt tài khoản của bất kỳ người dùng nào vi phạm các điều khoản này hoặc có hành vi gây hại đến cộng đồng AgriSystem mà không cần thông báo trước.
                  </p>
               </div>

               <div style={{ height: '1px', background: '#f1f5f9' }} />

               <div className="flex-col" style={{ gap: '16px', textAlign: 'center' }}>
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>Cập nhật lần cuối: 27 tháng 04, 2024</p>
                  <Link href="/" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '8px', 
                    color: '#064e3b', 
                    fontWeight: '800', 
                    justifyContent: 'center',
                    textDecoration: 'none'
                  }}>
                     <ChevronLeft size={18} /> Quay lại trang chủ
                  </Link>
               </div>

            </div>
         </div>
      </main>

    </div>
  );
}
