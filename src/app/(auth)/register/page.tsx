"use client";

import { 
  Users,
  ChevronRight, 
  Leaf,
  Home,
  HelpCircle,
  FileText,
  ShieldCheck,
  Globe
} from "lucide-react";
import Link from "next/link";
import "./register.css";

export default function RegisterPage() {
  return (
    <div className="register-container">
      
      {/* Left Column: Visual & Branding */}
      <div className="register-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex-row" style={{ gap: '12px', marginBottom: '40px' }}>
             <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Leaf size={28} />
             </div>
             <h2 className="font-display-nexus" style={{ fontSize: '32px', fontWeight: '900', color: 'white', letterSpacing: '-1px' }}>AgriSystem</h2>
          </div>

          <div className="flex-col" style={{ gap: '24px', maxWidth: '480px' }}>
            <h1 className="font-display-nexus" style={{ fontSize: '64px', fontWeight: '800', color: 'white', lineHeight: '1', letterSpacing: '-2px' }}>
              Bắt đầu <br/> hành trình <span style={{ color: '#bbf7d0' }}>mới</span>
            </h1>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', fontWeight: '500' }}>
              Trở thành một phần của hệ sinh thái nông nghiệp kỹ thuật số lớn nhất Việt Nam. Kết nối, tăng trưởng và thịnh vượng cùng AgriSystem.
            </p>
            
            <div className="flex-row" style={{ gap: '32px', marginTop: '48px' }}>
               <div className="flex-col" style={{ gap: '4px' }}>
                  <span className="font-display-nexus" style={{ fontSize: '28px', fontWeight: '900', color: 'white' }}>100%</span>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Minh bạch dữ liệu</span>
               </div>
               <div style={{ width: '1px', height: '44px', background: 'rgba(255,255,255,0.1)' }} />
               <div className="flex-col" style={{ gap: '4px' }}>
                  <span className="font-display-nexus" style={{ fontSize: '28px', fontWeight: '900', color: 'white' }}>24/7</span>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Hỗ trợ đối tác</span>
               </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: '40px', left: '80px', display: 'flex', alignItems: 'center', gap: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
           <ShieldCheck size={14} />
           <span>Security Level: Tier-3 Certified</span>
        </div>
      </div>

      {/* Right Column: Registration Form */}
      <div className="register-right">
        
        <div className="flex-col" style={{ gap: '40px', width: '100%', maxWidth: '420px', margin: '0 auto' }}>
          
          {/* Header */}
          <div className="flex-col" style={{ gap: '12px' }}>
             <div className="status-pill success" style={{ width: 'fit-content', letterSpacing: '1px' }}>
                <ShieldCheck size={12} style={{ marginRight: '8px', display: 'inline' }} />
                PRIVATE SYSTEM
             </div>
             <h2 className="font-display-nexus" style={{ fontSize: '36px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1px' }}>Đăng ký tài khoản</h2>
             <p style={{ color: '#64748b', fontSize: '15px', fontWeight: '500' }}>Hệ thống AgriSystem hiện đang hoạt động theo mô hình quản lý nội bộ.</p>
          </div>

          {/* Info Card */}
          <div className="onboarding-card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
             <div className="flex-col" style={{ position: 'relative', zIndex: 1, gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                   <Users size={24} />
                 </div>
                <div className="flex-col" style={{ gap: '8px' }}>
                   <span className="font-display-nexus" style={{ fontSize: '18px', fontWeight: '900', color: '#0f172a' }}>Hệ thống giới hạn</span>
                   <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.6', fontWeight: '500' }}>
                      Để đảm bảo tính bảo mật và quản lý đúng phân cấp, tài khoản người dùng (Đại lý & CTV) sẽ được **Admin** hoặc **Người giới thiệu** trực tiếp khởi tạo.
                   </p>
                </div>
             </div>
          </div>

          {/* Action Button - Contact */}
          <div className="flex-col" style={{ gap: '24px' }}>
             <Link 
               href="/help"
               style={{ 
                 background: '#14532d', 
                 color: 'white', 
                 padding: '20px', 
                 borderRadius: '20px', 
                 textAlign: 'center',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 gap: '12px',
                 fontWeight: '800',
                 boxShadow: '0 10px 25px rgba(20, 83, 45, 0.2)',
                 textDecoration: 'none'
               }}
             >
                <HelpCircle size={20} />
                LIÊN HỆ QUẢN TRỊ VIÊN
             </Link>

             <p style={{ textAlign: 'center', fontSize: '14px', color: '#475569', fontWeight: '600', lineHeight: '1.6' }}>
                Vui lòng liên hệ với Admin khu vực hoặc Đại lý trực tiếp của bạn để nhận thông tin đăng nhập và bắt đầu kinh doanh.
             </p>
          </div>

          <div style={{ height: '1px', background: '#f1f5f9' }} />

          <div className="flex-col" style={{ gap: '16px', alignItems: 'center' }}>
             <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>Bạn đã có tài khoản?</span>
             <Link 
               href="/login" 
               style={{ 
                 color: '#14532d', 
                 fontWeight: '900', 
                 fontSize: '14px', 
                 textDecoration: 'none',
                 display: 'flex',
                 alignItems: 'center',
                 gap: '6px',
                 letterSpacing: '0.5px'
               }}
             >
                ĐĂNG NHẬP NGAY
                <ChevronRight size={16} />
             </Link>
          </div>

          {/* Partner Program CTA */}
          <div className="partner-cta-box animate-fade-in" style={{ 
            background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            padding: '24px',
            borderRadius: '24px',
            border: '1px solid #bbf7d0',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
             <div className="flex-row" style={{ gap: '10px', color: '#14532d' }}>
                <Globe size={18} />
                <span style={{ fontSize: '13px', fontWeight: '900', letterSpacing: '0.5px' }}>CHƯƠNG TRÌNH ĐỐI TÁC</span>
             </div>
             <p style={{ fontSize: '13px', color: '#166534', fontWeight: '600', lineHeight: '1.5' }}>
                Tìm hiểu thêm về chính sách chiết khấu và quyền lợi của Đại lý & CTV trong hệ thống AgriSystem.
             </p>
             <Link href="/partner" className="partner-link-hover" style={{ 
               color: '#14532d', 
               fontSize: '14px', 
               fontWeight: '900', 
               display: 'flex', 
               alignItems: 'center', 
               gap: '8px',
               textDecoration: 'none',
               marginTop: '4px',
               cursor: 'pointer'
             }}>
                XEM CHI TIẾT <ChevronRight size={16} />
             </Link>
          </div>

          <div style={{ height: '1px', background: '#f1f5f9' }} />

          {/* Footer Utility Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '10px', padding: '20px 0' }}>
             <Link href="/" className="footer-utility-btn">
                <Home size={14} />
                <span>Trang chủ</span>
             </Link>
             <Link href="/help" className="footer-utility-btn">
                <HelpCircle size={14} />
                <span>Hỗ trợ</span>
             </Link>
             <Link href="/privacy" className="footer-utility-btn">
                <FileText size={14} />
                <span>Chính sách</span>
             </Link>
          </div>

        </div>

        <div style={{ marginTop: 'auto', textAlign: 'center', opacity: 0.5, fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.5px' }}>
           © 2024 AgriSystem SYSTEM. ENTERPRISE GRADE SECURITY.
        </div>
      </div>

    </div>
  );
}



