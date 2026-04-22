"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { 
  ShieldCheck, 
  Store, 
  Users, 
  ArrowRight, 
  Leaf,
  ChevronRight,
  Sparkles,
  Lock,
  Home,
  HelpCircle,
  FileText,
  Globe
} from "lucide-react";
import Link from "next/link";
import "./login.css";

const ROLES = [
  { 
    id: 'admin', 
    label: 'ADMIN', 
    title: 'Quản trị viên', 
    desc: 'Điều hành hệ thống & Kiểm soát mạng lưới',
    icon: <ShieldCheck size={20} />,
    color: '#1e293b'
  },
  { 
    id: 'agency', 
    label: 'ĐẠI LÝ', 
    title: 'Đại lý phân phối', 
    desc: 'Quản lý kho hàng & Giao dịch đại lý',
    icon: <Store size={20} />,
    color: '#14532d'
  },
  { 
    id: 'ctv', 
    label: 'CTV', 
    title: 'Cộng tác viên', 
    desc: 'Phát triển thị trường & Kinh doanh độc lập',
    icon: <Users size={20} />,
    color: '#059669'
  }
];

export default function LoginPage() {
  const [activeRole, setActiveRole] = useState(ROLES[1]); // Default to Agency

  return (
    <div className="login-container">
      
      {/* Left Column: Visual & Branding */}
      <div className="login-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex-row" style={{ gap: '12px', marginBottom: '40px' }}>
             <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Leaf size={28} />
             </div>
             <h2 className="font-display-nexus" style={{ fontSize: '32px', fontWeight: '900', color: 'white', letterSpacing: '-1px' }}>Rice ERP</h2>
          </div>

          <div className="flex-col" style={{ gap: '24px', maxWidth: '480px' }}>
            <h1 className="font-display-nexus" style={{ fontSize: '64px', fontWeight: '800', color: 'white', lineHeight: '1', letterSpacing: '-2px' }}>
              Nâng tầm <br/> <span style={{ color: '#bbf7d0' }}>Nông sản Việt</span>
            </h1>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', fontWeight: '500' }}>
              Hệ thống quản trị và phân phối thông minh giúp kết nối nông dân, đại lý và người tiêu dùng qua nền tảng công nghệ hiện đại.
            </p>
            
            <div className="flex-row" style={{ gap: '32px', marginTop: '48px' }}>
               <div className="flex-col" style={{ gap: '4px' }}>
                  <span className="font-display-nexus" style={{ fontSize: '28px', fontWeight: '900', color: 'white' }}>500+</span>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Đại lý vận hành</span>
               </div>
               <div style={{ width: '1px', height: '44px', background: 'rgba(255,255,255,0.1)' }} />
               <div className="flex-col" style={{ gap: '4px' }}>
                  <span className="font-display-nexus" style={{ fontSize: '28px', fontWeight: '900', color: 'white' }}>10k+</span>
                  <span style={{ fontSize: '11px', fontWeight: '800', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Giao dịch tháng</span>
               </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: '40px', left: '80px', display: 'flex', alignItems: 'center', gap: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
           <Globe size={14} />
           <span>Region: SE_ASIA_NODE_01</span>
        </div>
      </div>

      {/* Right Column: Authentication Form */}
      <div className="login-right">
        
        <div className="flex-col" style={{ gap: '40px', width: '100%', maxWidth: '420px', margin: '0 auto' }}>
          
          {/* Header */}
          <div className="flex-col" style={{ gap: '12px' }}>
             <div className="status-pill success" style={{ width: 'fit-content', letterSpacing: '1px' }}>
                <Sparkles size={12} style={{ marginRight: '8px', display: 'inline' }} />
                SECURE ACCESS
             </div>
             <h2 className="font-display-nexus" style={{ fontSize: '36px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1px' }}>Chào mừng trở lại</h2>
             <p style={{ color: '#64748b', fontSize: '15px', fontWeight: '500' }}>Vui lòng chọn vai trò để tiếp tục phiên làm việc.</p>
          </div>

          {/* Role Selection Tabs */}
          <div className="role-tabs">
            {ROLES.map((role) => (
              <button
                key={role.id}
                onClick={() => setActiveRole(role)}
                className={`role-tab ${activeRole.id === role.id ? 'active' : ''}`}
              >
                <span style={{ transform: activeRole.id === role.id ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.3s' }}>
                  {role.icon}
                </span>
                {role.label}
              </button>
            ))}
          </div>

          {/* Active Role Card Info */}
          <div className="card-premium" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'center', height: 'auto' }}>
             <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                {activeRole.icon}
             </div>
             <div className="flex-col" style={{ gap: '2px' }}>
                <span className="font-display-nexus" style={{ fontSize: '15px', fontWeight: '900', color: '#0f172a' }}>{activeRole.title}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>{activeRole.desc}</span>
             </div>
          </div>

          {/* Login Actions */}
          <div className="flex-col" style={{ gap: '20px' }}>
            <button 
              onClick={() => signIn("google")}
              className="btn-google"
            >
              <svg style={{ width: '20px', height: '20px' }} viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Tiếp tục với Google
            </button>
            
            <p style={{ textAlign: 'center', fontSize: '13px', color: '#94a3b8', fontWeight: '500', lineHeight: '1.6' }}>
               Bằng cách đăng nhập, bạn đồng ý với <a href="#" style={{ color: '#14532d', fontWeight: '800', textDecoration: 'none' }}>Điều khoản</a> & <a href="#" style={{ color: '#14532d', fontWeight: '800', textDecoration: 'none' }}>Bảo mật</a> của Rice ERP.
            </p>
          </div>

          <div style={{ height: '1px', background: '#f1f5f9' }} />

          <div className="flex-col" style={{ gap: '16px', alignItems: 'center' }}>
             <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>Bạn chưa có tài khoản?</span>
             <Link 
               href="/register" 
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
                ĐĂNG KÝ TRỞ THÀNH {activeRole.label}
                <ChevronRight size={16} />
             </Link>
          </div>

          {/* Footer Utility Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '20px', padding: '20px 0', borderTop: '1px solid #f8fafc' }}>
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
           © 2024 RICE ERP SYSTEM. ENTERPRISE GRADE SECURITY.
        </div>
      </div>

    </div>
  );
}
