
// Placeholder for registration action
async function submitRegistrationAction(formData: FormData) {
  "use server";
  // Logic to handle registration
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <div className="nexus-full-page-center">
      {/* Background Ambience */}
      <div className="light-leak light-leak-green" style={{ opacity: 0.08, transform: 'scale(1.8)' }} />
      
      <div className="nexus-module" style={{ maxWidth: '520px' }}>
        
        {/* Portal Header */}
        <div className="nexus-center" style={{ marginBottom: '32px' }}>
          <div className="nexus-badge-protocol" style={{ marginBottom: '16px' }}>
             Onboarding Protocol v2.1
          </div>
          <h1 className="font-display-nexus" style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '-0.04em', color: 'white', marginBottom: '8px' }}>
            Tham gia <span style={{ color: 'var(--color-accent)' }}>Rice Network</span>
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
            Đăng ký trở thành Đối tác hoặc Đại lý vận hành
          </p>
        </div>

        {/* Form Module */}
        <div className="glass-card" style={{ padding: '40px' }}>
          <form action={submitRegistrationAction} className="nexus-stack" style={{ gap: '24px' }}>
            
            <div className="nexus-stack" style={{ gap: '16px' }}>
              <div className="nexus-stack" style={{ gap: '6px' }}>
                <label style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.4)', paddingLeft: '4px' }}>Mã giới thiệu (nếu có)</label>
                <input 
                  name="referralCode" 
                  defaultValue={ref || ""} 
                  placeholder="Vật phẩm: RICE8888" 
                  style={{ 
                    width: '100%', 
                    background: '#0c1324', 
                    border: ref ? '1px solid rgba(255, 215, 0, 0.4)' : '1px solid rgba(255,255,255,0.05)',
                    padding: '16px',
                    borderRadius: '16px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: 700,
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="nexus-stack" style={{ gap: '6px' }}>
                  <label style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.4)', paddingLeft: '4px' }}>Số điện thoại</label>
                  <input name="phone" type="tel" placeholder="090..." style={{ width: '100%', background: '#0c1324', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', color: 'white', fontSize: '14px', fontWeight: 700, outline: 'none' }} required />
                </div>
                <div className="nexus-stack" style={{ gap: '6px' }}>
                  <label style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.4)', paddingLeft: '4px' }}>Mã số thuế (KYC)</label>
                  <input name="taxId" placeholder="Mã số thuế" style={{ width: '100%', background: '#0c1324', border: '1px solid rgba(255,255,255,0.05)', padding: '16px', borderRadius: '16px', color: 'white', fontSize: '14px', fontWeight: 700, outline: 'none' }} required />
                </div>
              </div>
            </div>

            <div style={{ background: 'rgba(255, 215, 0, 0.05)', border: '1px solid rgba(255, 215, 0, 0.1)', padding: '20px', borderRadius: '20px' }}>
               <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, fontWeight: 500 }}>
                 Bằng cách tiếp tục, bạn đồng ý với Điều khoản vận hành hệ thống. Dữ liệu đối tác được mã hóa đầu-cuối theo tiêu chuẩn <span style={{ color: 'var(--color-accent)', fontWeight: 800 }}>Nexus Core</span>.
               </p>
            </div>

            <button type="submit" className="btn-join-nexus" style={{ width: '100%', height: '56px' }}>
              Gửi yêu cầu gia nhập
            </button>
            
            <div className="nexus-center">
              <a href="/login" className="nexus-link-hover" style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Đổi tài khoản xác thực</a>
            </div>
          </form>
        </div>

        <div className="nexus-center" style={{ marginTop: '32px', opacity: 0.15, fontSize: '8px', fontWeight: 900, letterSpacing: '0.4em', textTransform: 'uppercase' }}>
           Region: SE_ASIA_NODE_01
        </div>
      </div>
    </div>
  );
}
