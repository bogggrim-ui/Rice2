"use client";

import React from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  ChevronRight, 
  Play, 
  Star,
  GraduationCap,
  Target,
  Zap
} from "lucide-react";

export default function PartnerLandingPage() {
  return (
    <div className="flex-col" style={{ background: 'white' }}>
      
      {/* Hero Section */}
      <section style={{ 
        minHeight: '85vh', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '100px 80px 40px 80px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background Decor */}
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(20, 83, 45, 0.05) 0%, transparent 70%)', filter: 'blur(60px)' }} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          
          <div className="flex-col" style={{ gap: '32px', justifyContent: 'center' }}>
            <div className="status-pill success" style={{ width: 'fit-content' }}>
               <Star size={12} style={{ marginRight: '8px', display: 'inline' }} fill="currentColor" />
               CHƯƠNG TRÌNH CTV ĐẠI LÝ
            </div>
            <h1 className="font-display-nexus" style={{ fontSize: '72px', fontWeight: '900', color: '#14532d', lineHeight: '1.1', letterSpacing: '-3px' }}>
              Canh tác <br/> mạng lưới của <span style={{ color: '#22c55e' }}>bạn.</span>
            </h1>
            <p style={{ fontSize: '18px', color: '#64748b', lineHeight: '1.6', maxWidth: '480px', fontWeight: '500' }}>
              Trở thành CTV của Digital Harvest. Cung cấp các công cụ ERP hiện đại cho nông dân địa phương và xây dựng dòng thu nhập thụ động bền vững.
            </p>
            
            <div className="flex-row" style={{ gap: '20px', marginTop: '16px' }}>
              <Link href="/register" className="btn-primary" style={{ padding: '20px 40px', fontSize: '16px', borderRadius: '20px' }}>
                 Tìm hiểu cách tham gia <ChevronRight size={20} />
              </Link>
              <button 
                onClick={() => document.getElementById('advantages')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex-row" 
                style={{ background: 'white', border: '1px solid #e2e8f0', padding: '18px 32px', borderRadius: '20px', gap: '12px', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}
              >
                 <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#14532d' }}>
                    <Play size={14} fill="currentColor" />
                 </div>
                 Xem giới thiệu
              </button>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
             <img 
               src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1000" 
               alt="Agriculture" 
               style={{ width: '100%', height: '600px', objectFit: 'cover', borderRadius: '40px', boxShadow: '0 40px 100px rgba(0,0,0,0.1)' }}
             />
             
             {/* Floating Info Cards */}
             <div className="card-premium shadow-xl" style={{ position: 'absolute', top: '40px', right: '-40px', width: '280px', padding: '24px' }}>
                <div className="flex-row" style={{ marginBottom: '16px', color: '#22c55e' }}>
                   <TrendingUp size={24} />
                </div>
                <h3 className="font-display-nexus" style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>Hoa hồng cao</h3>
                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Nhận lợi nhuận xứng đáng trên mỗi đơn hàng thành công.</p>
                <div style={{ marginTop: '16px', fontSize: '28px', fontWeight: '900', color: '#14532d' }}>Lên tới 25%</div>
                <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8' }}>MỨC CHIẾT KHẤU F1</span>
             </div>

             <div className="card-premium shadow-xl" style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '280px', padding: '0', overflow: 'hidden' }}>
                <img 
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400" 
                  alt="Analytics" 
                  style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                />
                <div style={{ padding: '20px' }}>
                   <div className="flex-row" style={{ gap: '8px', color: '#14532d' }}>
                      <Target size={14} />
                      <span style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}>Số liệu thời gian thực</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Advantage Section */}
      <section id="advantages" style={{ padding: '120px 0', background: 'white' }}>
         <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <h2 className="font-display-nexus" style={{ fontSize: '48px', fontWeight: '900', color: '#0f172a', marginBottom: '16px', letterSpacing: '-2px' }}>Lợi thế khi là Đối tác</h2>
            <p style={{ maxWidth: '600px', margin: '0 auto 80px', color: '#64748b', fontSize: '18px' }}>
               Chúng tôi cung cấp công cụ, kiến thức và công nghệ. Bạn cung cấp sự kết nối với mảnh đất và những người nông dân.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px', padding: '0 40px' }}>
               <AdvantageCard 
                 icon={<GraduationCap size={32} />} 
                 title="Đào tạo bài bản" 
                 desc="Truy cập kho tài liệu ERP, chiến lược bán hàng và kiến thức nông nghiệp chuyên sâu."
               />
               <AdvantageCard 
                 icon={<Zap size={32} />} 
                 title="Phát triển mạng lưới" 
                 desc="Xây dựng vùng thị trường riêng. Nền tảng hỗ trợ theo dõi leads, chuyển đổi và sức khỏe hệ thống."
               />
               <AdvantageCard 
                 icon={<TrendingUp size={32} />} 
                 title="Thanh toán minh bạch" 
                 desc="Xem thu nhập thời gian thực qua Cổng Đối tác. Nhận hoa hồng tự động hàng tháng vào tài khoản."
               />
            </div>
         </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '80px 40px' }}>
         <div style={{ 
           maxWidth: '1200px', 
           margin: '0 auto', 
           background: '#14532d', 
           borderRadius: '40px', 
           padding: '80px', 
           textAlign: 'center',
           position: 'relative',
           overflow: 'hidden'
         }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.1, backgroundImage: 'url("https://www.transparenttextures.com/patterns/paddy.png")' }} />
            <h2 className="font-display-nexus" style={{ fontSize: '48px', fontWeight: '800', color: 'white', marginBottom: '24px', position: 'relative' }}>Sẵn sàng gieo mầm thành công?</h2>
            <Link href="/register" className="btn-primary" style={{ background: 'white', color: '#14532d', padding: '20px 48px', fontSize: '18px', display: 'inline-flex', position: 'relative' }}>
               LIÊN HỆ THAM GIA MẠNG LƯỚI <ChevronRight size={20} />
            </Link>
         </div>
      </section>
    </div>
  );
}

function AdvantageCard({ icon, title, desc }: any) {
  return (
    <div className="card-premium" style={{ padding: '48px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
       <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: '#f0fdf4', color: '#14532d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
       </div>
       <h3 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>{title}</h3>
       <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.6' }}>{desc}</p>
    </div>
  );
}


