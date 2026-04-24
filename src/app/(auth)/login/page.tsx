"use client";

import { useState } from "react";
import { 
  ShieldCheck, 
  Store, 
  Users, 
  Leaf,
  ChevronRight,
  Sparkles,
  Lock,
  Home,
  HelpCircle,
  FileText,
  Globe,
  Loader2,
  Mail,
  Fingerprint
} from "lucide-react";
import Link from "next/link";
import "./login.css";
import { loginWithGoogle, loginWithCredentials } from "@/app/actions/auth";
import { useTransition } from "react";

const ROLES = [
  { 
    id: 'admin', 
    label: 'ADMIN', 
    title: 'Quản trị viên', 
    desc: 'Điều hành hệ thống & Kiểm soát mạng lưới',
    icon: <ShieldCheck size={18} />,
    color: '#1e293b'
  },
  { 
    id: 'agency', 
    label: 'ĐẠI LÝ', 
    title: 'Đại lý phân phối', 
    desc: 'Quản lý kho hàng & Giao dịch đại lý',
    icon: <Store size={18} />,
    color: '#14532d'
  },
  { 
    id: 'ctv', 
    label: 'CTV', 
    title: 'Cộng tác viên', 
    desc: 'Phát triển thị trường & Kinh doanh độc lập',
    icon: <Users size={18} />,
    color: '#059669'
  }
];

export default function LoginPage() {
  const [activeRole, setActiveRole] = useState(ROLES[0]); // Default to Admin as per mock
  const [isPending, startTransition] = useTransition();

  const handleGoogleLogin = () => {
    startTransition(() => {
      loginWithGoogle(activeRole.id, "/");
    });
  };

  return (
    <div className="login-container">
      
      {/* Left Column: Visual & Branding */}
      <div className="login-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '60px' }}>
             <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Leaf size={24} />
             </div>
             <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'white', letterSpacing: '-0.5px' }}>AgriSystem</h2>
          </div>

          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '480px' }}>
            <h1 style={{ fontSize: '72px', fontWeight: '800', color: 'white', lineHeight: '1.1', letterSpacing: '-3px' }}>
              Nâng tầm <br/> <span style={{ color: '#bbf7d0' }}>Nông sản Việt</span>
            </h1>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.6', fontWeight: '500' }}>
              Hệ thống quản trị và phân phối thông minh giúp kết nối nông dân, đại lý và người tiêu dùng qua nền tảng công nghệ hiện đại.
            </p>
            
            <div className="flex-row" style={{ display: 'flex', alignItems: 'center', gap: '48px', marginTop: '40px' }}>
               <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '36px', fontWeight: '900', color: 'white' }}>500+</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Đại lý vận hành</span>
               </div>
               <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '36px', fontWeight: '900', color: 'white' }}>10k+</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Giao dịch tháng</span>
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
        
        <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '32px', width: '100%', maxWidth: '420px', margin: '0 auto' }}>
          
          {/* Header */}
          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
             <div className="status-pill success" style={{ width: 'fit-content' }}>
                <Sparkles size={12} style={{ marginRight: '8px' }} />
                SECURE ACCESS
             </div>
             <h2 style={{ fontSize: '42px', fontWeight: '800', color: '#0f172a', letterSpacing: '-1.5px' }}>Chào mừng trở lại</h2>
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
                {role.id === 'admin' && <ShieldCheck size={18} />}
                {role.id === 'agency' && <Store size={18} />}
                {role.id === 'ctv' && <Users size={18} />}
                {role.label}
              </button>
            ))}
          </div>

          {/* Active Role Card Info */}
          <div style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center', background: '#ffffff', borderRadius: '24px', border: '1px solid #f1f5f9', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
             <div style={{ width: '56px', height: '56px', borderRadius: '18px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: activeRole.color, border: '1px solid #e2e8f0' }}>
                <Fingerprint size={28} />
             </div>
             <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>{activeRole.title}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', lineHeight: '1.4' }}>{activeRole.desc}</span>
             </div>
          </div>

          {/* Login Actions */}
          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <form action={async (formData) => {
              const result = await loginWithCredentials(formData);
              if (result?.error) {
                alert(result.error);
              }
            }} className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: '700', color: '#334155', marginLeft: '4px' }}>Địa chỉ Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '18px', top: '19px', color: '#94a3b8' }} />
                  <input 
                    name="email"
                    type="email" 
                    placeholder="0900000000" 
                    className="input-premium-light" 
                    style={{ paddingLeft: '52px', width: '100%' }}
                    required
                  />
                </div>
              </div>

              <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: '700', color: '#334155', marginLeft: '4px' }}>Mật khẩu</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '18px', top: '19px', color: '#94a3b8' }} />
                  <input 
                    name="password"
                    type="password" 
                    placeholder="••••••••" 
                    className="input-premium-light" 
                    style={{ paddingLeft: '52px', width: '100%' }}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isPending}
                className="btn-register-main"
                style={{ background: '#1e293b' }} // Dark for Admin, can be dynamic
              >
                {isPending ? <Loader2 className="animate-spin" size={20} /> : `Đăng nhập ${activeRole.label}`}
              </button>
            </form>

            <div className="divider">HOẶC TIẾP TỤC VỚI</div>

            <button 
              onClick={handleGoogleLogin}
              disabled={isPending}
              className="btn-google"
            >
              <svg viewBox="0 0 48 48" style={{ width: '22px', height: '22px' }}>
                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
              </svg>
              <span style={{ fontWeight: '800' }}>Google Account</span>
            </button>
            
            <p style={{ textAlign: 'center', fontSize: '13px', color: '#94a3b8', fontWeight: '500', lineHeight: '1.6' }}>
               Bằng cách đăng nhập, bạn đồng ý với <a href="#" style={{ color: '#1e293b', fontWeight: '800', textDecoration: 'none' }}>Điều khoản</a> & <a href="#" style={{ color: '#1e293b', fontWeight: '800', textDecoration: 'none' }}>Bảo mật</a> của AgriSystem.
            </p>
          </div>

          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', marginTop: '8px' }}>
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
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '40px' }}>
             <Link href="/" className="footer-utility-btn">
                <Home size={14} />
                <span>TRANG CHỦ</span>
             </Link>
             <Link href="/help" className="footer-utility-btn">
                <HelpCircle size={14} />
                <span>HỖ TRỢ</span>
             </Link>
             <Link href="/privacy" className="footer-utility-btn">
                <FileText size={14} />
                <span>CHÍNH SÁCH</span>
             </Link>
          </div>

        </div>

        <div style={{ marginTop: '40px', textAlign: 'center', opacity: 0.5, fontSize: '11px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.5px' }}>
           © 2024 AgriSystem SYSTEM. ENTERPRISE GRADE SECURITY.
        </div>
      </div>

    </div>
  );
}

