import React from "react";
import { HelpCircle, MessageSquare, Phone, Mail, ChevronLeft, Search } from "lucide-react";
import Link from "next/link";

export default function HelpPage() {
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
                 <HelpCircle size={40} />
              </div>
           </div>
           <h1 className="font-display-nexus" style={{ fontSize: '56px', fontWeight: '900', marginBottom: '16px', letterSpacing: '-2px' }}>Trung tâm Hỗ trợ</h1>
           <p style={{ fontSize: '18px', opacity: 0.8 }}>Chúng tôi luôn sẵn sàng đồng hành cùng bạn trên mọi nẻo đường nông sản.</p>
        </div>
      </section>

      {/* Content section */}
      <main style={{ maxWidth: '900px', margin: '-40px auto 100px', padding: '0 20px', position: 'relative', zIndex: 2 }}>
         <div className="card-premium" style={{ padding: '64px', background: 'white' }}>
            
            <div className="flex-col" style={{ gap: '48px' }}>
               
               {/* Contact Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
                  
                  <div className="flex-col" style={{ gap: '16px', padding: '32px', background: '#f8fafc', borderRadius: '24px' }}>
                     <div style={{ color: '#059669' }}>
                        <Phone size={24} />
                     </div>
                     <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Hotline 24/7</h3>
                     <p style={{ color: '#64748b' }}>Hỗ trợ trực tiếp các vấn đề về đơn hàng và kỹ thuật.</p>
                     <a href="tel:1900xxxx" style={{ fontSize: '24px', fontWeight: '900', color: '#064e3b', textDecoration: 'none' }}>1900 XXXX</a>
                  </div>

                  <div className="flex-col" style={{ gap: '16px', padding: '32px', background: '#f8fafc', borderRadius: '24px' }}>
                     <div style={{ color: '#059669' }}>
                        <Mail size={24} />
                     </div>
                     <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Email Hỗ trợ</h3>
                     <p style={{ color: '#64748b' }}>Gửi yêu cầu chi tiết hoặc đề xuất hợp tác.</p>
                     <a href="mailto:support@agrisystem.vn" style={{ fontSize: '20px', fontWeight: '900', color: '#064e3b', textDecoration: 'none' }}>support@agrisystem.vn</a>
                  </div>

               </div>

               {/* FAQs Section */}
               <div className="flex-col" style={{ gap: '24px' }}>
                  <h2 className="font-display-nexus" style={{ fontSize: '32px', fontWeight: '900', color: '#064e3b' }}>Câu hỏi thường gặp</h2>
                  
                  {[
                    { q: "Làm thế nào để trở thành Đối tác của AgriSystem?", a: "Bạn chỉ cần nhấn vào nút 'Bắt đầu ngay' ở trang chủ, chọn vai trò Đối tác và điền đầy đủ thông tin. Đội ngũ của chúng tôi sẽ liên hệ xác nhận trong vòng 24h." },
                    { q: "Chính sách chiết khấu được tính như thế nào?", a: "Chiết khấu được tính dựa trên cấp bậc (Đại lý, CTV) và doanh số tích lũy hàng tháng. Chi tiết sẽ được hiển thị trong mục 'Hoa hồng' tại Dashboard cá nhân." },
                    { q: "Hàng hóa có được bảo hiểm không?", a: "Tất cả sản phẩm vận chuyển qua AgriSystem đều được cam kết chất lượng. Nếu có hư hỏng do vận chuyển, chúng tôi sẽ hoàn tiền hoặc đổi mới 100%." }
                  ].map((faq, index) => (
                    <div key={index} style={{ padding: '24px', borderBottom: '1px solid #f1f5f9' }}>
                       <h4 style={{ fontWeight: '800', marginBottom: '8px', color: '#1e293b' }}>{faq.q}</h4>
                       <p style={{ color: '#64748b', lineHeight: '1.6' }}>{faq.a}</p>
                    </div>
                  ))}
               </div>

               <div style={{ height: '1px', background: '#f1f5f9' }} />

               <div className="flex-col" style={{ gap: '16px', textAlign: 'center' }}>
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
