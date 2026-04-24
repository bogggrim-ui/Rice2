import React from "react";
import { Shield, Lock, Eye, FileText, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="flex-col" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      
      {/* Header section */}
      <section style={{ 
        background: '#14532d', 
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
                 <Shield size={40} />
              </div>
           </div>
           <h1 className="font-display-nexus" style={{ fontSize: '56px', fontWeight: '900', marginBottom: '16px', letterSpacing: '-2px' }}>Chính sách Bảo mật</h1>
           <p style={{ fontSize: '18px', opacity: 0.8 }}>Cam kết bảo vệ dữ liệu và quyền riêng tư của mạng lưới nông nghiệp Việt.</p>
        </div>
      </section>

      {/* Content section */}
      <main style={{ maxWidth: '900px', margin: '-40px auto 100px', padding: '0 20px', position: 'relative', zIndex: 2 }}>
         <div className="card-premium" style={{ padding: '64px', background: 'white' }}>
            
            <div className="flex-col" style={{ gap: '48px' }}>
               
               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#14532d' }}>
                     <Eye size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>1. Thu thập thông tin</h2>
                  </div>
                  <div style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Chúng tôi thu thập thông tin cần thiết để cung cấp dịch vụ ERP tốt nhất cho bạn, bao gồm:
                     <ul style={{ marginTop: '12px', paddingLeft: '20px' }}>
                        <li>Thông tin định danh: Họ tên, số điện thoại, địa chỉ email.</li>
                        <li>Thông tin kinh doanh: Vị trí kho hàng, dữ liệu tồn kho, lịch sử giao dịch.</li>
                        <li>Thông tin kỹ thuật: Địa chỉ IP, loại trình duyệt, dữ liệu GPS (cho Smart Routing).</li>
                     </ul>
                  </div>
               </div>

               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#14532d' }}>
                     <Lock size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>2. Bảo mật dữ liệu</h2>
                  </div>
                  <p style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Dữ liệu của bạn được mã hóa theo tiêu chuẩn AES-256 và lưu trữ trên hệ thống đám mây bảo mật cao. Chúng tôi cam kết không chia sẻ dữ liệu kinh doanh của bạn cho bất kỳ bên thứ ba nào khi chưa có sự đồng ý.
                  </p>
               </div>

               <div className="flex-col" style={{ gap: '16px' }}>
                  <div className="flex-row" style={{ gap: '12px', color: '#14532d' }}>
                     <FileText size={20} />
                     <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>3. Quyền của người dùng</h2>
                  </div>
                  <p style={{ color: '#64748b', lineHeight: '1.8', fontSize: '15px' }}>
                     Bạn có toàn quyền truy cập, chỉnh sửa hoặc yêu cầu xóa dữ liệu cá nhân của mình bất kỳ lúc nào thông qua Cổng quản trị AgriSystem.
                  </p>
               </div>

               <div style={{ height: '1px', background: '#f1f5f9' }} />

               <div className="flex-col" style={{ gap: '16px', textAlign: 'center' }}>
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>Cập nhật lần cuối: 22 tháng 04, 2024</p>
                  <Link href="/register" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '8px', 
                    color: '#14532d', 
                    fontWeight: '800', 
                    justifyContent: 'center',
                    textDecoration: 'none'
                  }}>
                     <ChevronLeft size={18} /> Quay lại đăng ký
                  </Link>
               </div>

            </div>
         </div>
      </main>

    </div>
  );
}


export const runtime = 'edge';
