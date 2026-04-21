import { signIn } from "@/infrastructure/auth/auth";

export default function LoginPage() {
  return (
    <div className="nexus-full-page-center">
      {/* Background Ambience */}
      <div className="light-leak light-leak-gold" style={{ opacity: 0.1, transform: 'scale(1.5)' }} />
      
      <div className="nexus-module">
        
        {/* Portal Header */}
        <div className="nexus-center" style={{ marginBottom: '40px' }}>
          <div className="nexus-badge-protocol" style={{ marginBottom: '16px' }}>
             Nexus Gateway Protocol
          </div>
          <h1 className="font-display-nexus" style={{ fontSize: '48px', fontWeight: 900, letterSpacing: '-0.05em', color: 'white', marginBottom: '8px' }}>
            Rice <span style={{ color: 'var(--color-accent)', fontStyle: 'italic' }}>ERP</span>
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', maxWidth: '280px', margin: '0 auto', fontWeight: 500 }}>
            Hệ thống quản lý chỉ huy & Phân phối nông sản thông minh
          </p>
        </div>

        {/* Central Gateway Module */}
        <div className="glass-card" style={{ padding: '48px', position: 'relative' }}>
          <div className="nexus-stack" style={{ gap: '32px' }}>
            
            <div className="nexus-center">
              <h2 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Chào mừng trở lại</h2>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em' }}>Xác thực để truy cập Station: SGN_HQ</p>
            </div>

            <form
              action={async () => {
                "use server";
                await signIn("google");
              }}
            >
              <button 
                type="submit" 
                className="btn-join-nexus" 
                style={{ 
                  width: '100%', 
                  height: '60px', 
                  background: 'white',
                  color: '#0c1324'
                }}
              >
                <svg className="nexus-icon-24" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span style={{ fontSize: '12px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Sign in with Google</span>
              </button>
            </form>

            <div style={{ position: 'relative', margin: '8px 0' }}>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%', borderTop: '1px solid rgba(255,255,255,0.05)' }}></div>
              </div>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                <span style={{ background: '#0c1324', padding: '0 12px', color: 'rgba(255,255,255,0.2)' }}>External Node Access</span>
              </div>
            </div>

            <div className="nexus-center">
              <a 
                href="/register" 
                className="nexus-link-hover"
                style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}
              >
                TRỞ THÀNH ĐỐI TÁC PHÂN PHỐI →
              </a>
            </div>

          </div>
        </div>

        {/* Technical Metadata */}
        <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', opacity: 0.2, fontSize: '8px', fontWeight: 900, letterSpacing: '0.3em', textTransform: 'uppercase', pointerEvents: 'none' }}>
           <span>Encrypted Link 256-bit</span>
           <span>v2.0.4 - Alpha</span>
        </div>

      </div>
    </div>
  );
}
