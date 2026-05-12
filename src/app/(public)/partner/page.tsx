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
import { PUBLIC_PRODUCT_IMAGE_PLACEHOLDER } from "@/lib/image-utils";

export default function PartnerLandingPage() {
  return (
    <div className="flex-col" style={{ background: '#ffffff', minHeight: '100vh', color: '#0f172a' }}>
      
      {/* Hero Section */}
      <section style={{ 
        minHeight: '90vh', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '80px clamp(20px, 6vw, 80px) 80px',
        paddingTop: 'calc(var(--public-nav-height, 104px) + 72px)',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        position: 'relative',
        overflow: 'visible'
      }}>
        {/* Background Decor — clip glow only, not floating cards */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)', filter: 'blur(80px)' }} />
        </div>

        <div className="partner-hero-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: 'clamp(32px, 6vw, 100px)', maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 1, alignItems: 'center' }}>
          
          <div className="flex-col" style={{ gap: '40px' }}>
            <div className="status-pill premium" style={{ width: 'fit-content' }}>
               <Star size={14} style={{ marginRight: '8px' }} />
               CHƯƠNG TRÌNH CTV ĐẠI LÝ
            </div>
            <h1 className="font-display-nexus" style={{ fontSize: 'clamp(42px, 8vw, 84px)', fontWeight: '950', color: '#064e3b', lineHeight: '0.95', letterSpacing: '-0.05em' }}>
              Canh tác <br/> mạng lưới của <span style={{ color: '#047857' }}>bạn.</span>
            </h1>
            <p style={{ fontSize: '20px', color: '#64748b', lineHeight: '1.6', maxWidth: '520px', fontWeight: '500' }}>
              Trở thành CTV của AgriSystem. Cung cấp các công cụ ERP hiện đại cho nông dân địa phương và xây dựng dòng thu nhập thụ động bền vững.
            </p>
            
            <div className="flex-row" style={{ gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
              <Link href="/register" className="btn-primary" style={{ padding: '24px 48px', fontSize: '18px', borderRadius: '24px', background: '#064e3b', color: 'white' }}>
                 Tìm hiểu cách tham gia <ChevronRight size={20} />
              </Link>
              <button 
                type="button"
                onClick={() => document.getElementById('advantages')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex-row" 
                style={{ 
                  background: 'white', 
                  border: '1px solid #94a3b8', 
                  padding: '22px 40px', 
                  borderRadius: '24px', 
                  gap: '16px', 
                  fontWeight: '800', 
                  fontSize: '16px', 
                  color: '#0f172a',
                  cursor: 'pointer', 
                  transition: 'all 0.2s',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
                }}
              >
                 <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#047857' }}>
                    <Play size={16} fill="currentColor" />
                 </div>
                 Xem giới thiệu
              </button>
            </div>
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             <div style={{ position: 'relative', width: '100%', maxWidth: '540px' }}>
                <img 
                  src={PUBLIC_PRODUCT_IMAGE_PLACEHOLDER}
                  alt="Agriculture" 
                  style={{ width: '100%', height: 'clamp(420px, 55vw, 640px)', objectFit: 'cover', borderRadius: '56px', boxShadow: '0 40px 100px rgba(0,0,0,0.15)' }}
                />
                
                {/* Refined Floating Cards */}
                <div className="partner-hero-float-card partner-float-card animate-reveal delay-2" style={{ position: 'absolute', top: '-40px', right: '-40px', width: '280px', padding: '32px', zIndex: 10 }}>
                   <div className="flex-row" style={{ marginBottom: '20px', color: '#10b981' }}>
                      <TrendingUp size={32} />
                   </div>
                   <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#0f172a', marginBottom: '8px' }}>Hoa hồng cao</h3>
                   <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.6' }}>Mức chiết khấu hấp dẫn cho đại lý F1 lên tới 25%.</p>
                   <div style={{ marginTop: '24px', fontSize: '36px', fontWeight: '950', color: '#064e3b' }}>25%</div>
                </div>

                <div className="partner-hero-float-card partner-float-card animate-reveal delay-3" style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '280px', padding: '32px', zIndex: 10 }}>
                   <div
                     style={{
                       display: 'inline-flex',
                       alignItems: 'center',
                       gap: '10px',
                       flexWrap: 'nowrap',
                       maxWidth: '100%',
                       marginBottom: '20px',
                       padding: '10px 16px',
                       borderRadius: '999px',
                       background: 'linear-gradient(180deg, #ecfdf5 0%, #d1fae5 100%)',
                       border: '1px solid #34d399',
                       color: '#065f46',
                       boxShadow: '0 2px 8px rgba(6, 78, 59, 0.08)',
                     }}
                   >
                      <Target size={22} strokeWidth={2.25} style={{ flexShrink: 0 }} aria-hidden />
                      <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.12em', lineHeight: 1.25 }}>
                        Thời gian thực
                      </span>
                   </div>
                   <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>Số liệu chính xác</h3>
                   <p style={{ fontSize: '14px', color: '#64748b', marginTop: '8px', lineHeight: '1.6' }}>Theo dõi leads và biến động doanh thu tức thì.</p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Advantage Section */}
      <section id="advantages" style={{ padding: '140px 0', background: '#ffffff' }}>
         <div style={{ maxWidth: '1300px', margin: '0 auto', textAlign: 'center', padding: '0 24px' }}>
            <h2 className="font-display-nexus" style={{ fontSize: 'clamp(34px, 6vw, 56px)', fontWeight: '950', color: '#064e3b', marginBottom: '20px', letterSpacing: '-0.04em' }}>Lợi thế khi là Đối tác</h2>
            <p style={{ maxWidth: '640px', margin: '0 auto 80px', color: '#475569', fontSize: '20px', lineHeight: '1.6', fontWeight: '500' }}>
               Chúng tôi cung cấp công cụ, kiến thức và công nghệ. Bạn cung cấp sự kết nối với mảnh đất và những người nông dân.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '40px' }}>
               <AdvantageCard 
                 icon={<GraduationCap size={36} />} 
                 title="Đào tạo bài bản" 
                 desc="Truy cập kho tài liệu ERP, chiến lược bán hàng và kiến thức nông nghiệp chuyên sâu từ chuyên gia."
               />
               <AdvantageCard 
                 icon={<Zap size={36} />} 
                 title="Phát triển mạng lưới" 
                 desc="Xây dựng vùng thị trường riêng. Nền tảng hỗ trợ theo dõi leads, chuyển đổi và sức khỏe hệ thống."
               />
               <AdvantageCard 
                 icon={<TrendingUp size={36} />} 
                 title="Thanh toán minh bạch" 
                 desc="Xem thu nhập thời gian thực qua Cổng Đối tác. Nhận hoa hồng tự động hàng tháng vào tài khoản."
               />
            </div>
         </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '100px 40px' }}>
         <div style={{ 
           maxWidth: '1300px', 
           margin: '0 auto', 
           background: '#064e3b', 
           borderRadius: '56px', 
           padding: '100px 80px', 
           textAlign: 'center',
           position: 'relative',
           overflow: 'hidden',
           boxShadow: '0 40px 100px rgba(6, 78, 59, 0.2)'
         }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.05, backgroundImage: 'url("https://www.transparenttextures.com/patterns/paddy.png")' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 className="font-display-nexus" style={{ fontSize: 'clamp(36px, 7vw, 64px)', fontWeight: '950', color: 'white', marginBottom: '32px', letterSpacing: '-0.04em' }}>Sẵn sàng gieo mầm thành công?</h2>
              <Link href="/register" className="btn-primary" style={{ background: 'white', color: '#064e3b', padding: '24px 64px', fontSize: '20px', display: 'inline-flex', borderRadius: '24px', fontWeight: '900' }}>
                 LIÊN HỆ THAM GIA MẠNG LƯỚI <ChevronRight size={24} style={{ marginLeft: '12px' }} />
              </Link>
            </div>
         </div>
      </section>
      <style jsx>{`
        @media (max-width: 1024px) {
          .partner-float-card {
            position: static !important;
            width: 100% !important;
            margin-top: 16px;
          }
        }
      `}</style>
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
       <p style={{ color: '#475569', fontSize: '15px', lineHeight: '1.65', fontWeight: '500' }}>{desc}</p>
    </div>
  );
}


