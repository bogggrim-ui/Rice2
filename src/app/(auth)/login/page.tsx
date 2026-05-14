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
import { loginWithCredentials } from "@/app/actions/auth";
import { useTransition } from "react";

const ROLES = [
  { 
    id: 'admin', 
    label: 'ADMIN', 
    title: 'Quản trị viên', 
    desc: 'Điều hành hệ thống & Kiểm soát mạng lưới',
    icon: <ShieldCheck size={18} />,
    color: '#064e3b'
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
  const [activeRole, setActiveRole] = useState(ROLES[0]);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="login-container">
      
      {/* Left Column: Visual & Branding */}
      <div className="login-left">
        <div className="login-left-glow" />
        
        <div className="sidebar-content animate-reveal">
          <div className="brand-tag">Premium Agronomy Platform</div>
          <div className="flex-row" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '60px' }}>
             <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <Leaf size={28} />
             </div>
             <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'white', letterSpacing: '-0.5px' }}>AgriSystem</h2>
          </div>

          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '520px' }}>
            <h1 style={{ fontSize: 'clamp(48px, 6vw, 72px)', fontWeight: '800', color: 'white', lineHeight: '1', letterSpacing: '-0.05em' }}>
              Nâng tầm <br/> <span style={{ color: '#fbbf24' }}>Nông sản Việt</span>
            </h1>
            <p style={{ fontSize: '20px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.6', fontWeight: '500' }}>
              Hệ thống quản trị và phân phối thông minh giúp kết nối nông dân, đại lý và người tiêu dùng qua nền tảng hiện đại.
            </p>
            
            <div className="sidebar-stats animate-reveal delay-1">
               <div className="sidebar-stat-item">
                  <h4>500+</h4>
                  <p>Đại lý vận hành</p>
               </div>
               <div className="sidebar-stat-item">
                  <h4>10k+</h4>
                  <p>Giao dịch tháng</p>
               </div>
            </div>
          </div>
        </div>

        <div className="animate-reveal delay-2" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
           <Globe size={14} />
           <span>Region: SE_ASIA_NODE_01</span>
        </div>
      </div>

      {/* Right Column: Authentication Form */}
      <div className="login-right">
        <div className="nav-top animate-reveal" style={{ position: 'absolute', top: '40px', right: '40px' }}>
           <Link href="/" className="nav-link">Quay lại trang chủ</Link>
        </div>

        <div className="animate-in delay-1" style={{ width: '100%', maxWidth: '440px', margin: '0 auto' }}>
          
          <div className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
             <div className="status-pill success" style={{ width: 'fit-content' }}>
                <Sparkles size={12} style={{ marginRight: '8px' }} />
                SECURE ACCESS
             </div>
             <h2 style={{ fontSize: '42px', fontWeight: '800', color: '#020a05', letterSpacing: '-0.04em' }}>Chào mừng trở lại</h2>
             <p style={{ color: '#6b7280', fontSize: '16px', fontWeight: '500' }}>Vui lòng chọn vai trò để tiếp tục phiên làm việc.</p>
          </div>

          <div className="role-tabs" style={{ marginBottom: '32px' }}>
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

          <div className="animate-reveal delay-2" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'center', background: 'white', borderRadius: '28px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '40px' }}>
             <div style={{ width: '56px', height: '56px', borderRadius: '18px', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: activeRole.color, border: '1px solid #f3f4f6' }}>
                <Fingerprint size={28} />
             </div>
             <div>
                <div style={{ fontSize: '17px', fontWeight: '800', color: '#020a05' }}>{activeRole.title}</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', lineHeight: '1.4' }}>{activeRole.desc}</div>
             </div>
          </div>

          <form action={async (formData) => {
            const result = await loginWithCredentials(formData);
            if (result?.success) {
              window.location.href = "/";
            } else if (result?.error) {
              alert(result.error);
            }
          }} className="flex-col" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={{ fontSize: '14px', fontWeight: '800', color: '#374151', marginLeft: '4px' }}>Tài khoản</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '20px', top: '21px', color: '#9ca3af' }} />
                <input 
                  name="identifier"
                  type="text" 
                  placeholder="Email hoặc Số điện thoại" 
                  className="input-premium-light" 
                  style={{ paddingLeft: '56px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <label style={{ fontSize: '14px', fontWeight: '800', color: '#374151', marginLeft: '4px' }}>Mật khẩu</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '20px', top: '21px', color: '#9ca3af' }} />
                <input 
                  name="password"
                  type="password" 
                  placeholder="••••••••" 
                  className="input-premium-light" 
                  style={{ paddingLeft: '56px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div style={{ textAlign: "right", marginTop: "-8px", marginBottom: "4px" }}>
              <Link
                href="/forgot-password"
                style={{ fontSize: "13px", fontWeight: "800", color: "#059669", textDecoration: "none" }}
              >
                Quên mật khẩu?
              </Link>
            </div>

            <button 
              type="submit"
              disabled={isPending}
              className="btn-register-main"
              style={{ background: '#020a05' }}
            >
              {isPending ? <Loader2 className="animate-spin" size={20} /> : `Tiếp tục với tư cách ${activeRole.label}`}
            </button>
          </form>

          <div style={{ marginTop: '32px', textAlign: 'center' }}>
             <p style={{ fontSize: '14px', color: '#6b7280', fontWeight: '600' }}>
                Bạn chưa có tài khoản?{' '}
                <Link href="/register" style={{ color: '#059669', fontWeight: '800', textDecoration: 'none' }}>
                   Đăng ký ngay
                </Link>
             </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '60px' }}>
             <Link href="/help" className="footer-utility-btn">
                <HelpCircle size={16} />
                <span>Hỗ trợ</span>
             </Link>
             <Link href="/privacy" className="footer-utility-btn">
                <FileText size={16} />
                <span>Chính sách</span>
             </Link>
          </div>

        </div>

        <div style={{ position: 'absolute', bottom: '40px', left: '0', right: '0', textAlign: 'center', opacity: 0.5, fontSize: '11px', fontWeight: '800', color: '#9ca3af', letterSpacing: '0.1em' }}>
           © 2026 AGRISYSTEM ERP. ENTERPRISE GRADE SECURITY.
        </div>
      </div>

    </div>
  );
}




