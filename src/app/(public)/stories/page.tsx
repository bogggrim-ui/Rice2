import React from "react";
import { BookOpen, Star, Quote, ArrowRight, ChevronRight, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { PUBLIC_PRODUCT_IMAGE_PLACEHOLDER } from "@/lib/image-utils";

export default function StoriesPage() {
  const stories = [
      {
        title: "Hợp tác xã Nông nghiệp Xanh",
        author: "Ông Nguyễn Văn A",
        role: "Giám đốc HTX",
        content: "Từ khi áp dụng AgriSystem, chúng tôi đã giảm được 30% thất thoát sau thu hoạch và quản lý được chính xác từng kg lúa của bà con nông dân.",
        image: PUBLIC_PRODUCT_IMAGE_PLACEHOLDER,
        metric: "+30% Năng suất"
      },
      {
        title: "Đại lý Phân phối Miền Tây",
        author: "Bà Trần Thị B",
        role: "Chủ đại lý",
        content: "Việc theo dõi tồn kho và dòng tiền chưa bao giờ dễ dàng đến thế. Hệ thống giúp tôi đưa ra quyết định nhập hàng thông minh hơn.",
        image: PUBLIC_PRODUCT_IMAGE_PLACEHOLDER,
        metric: "-20% Chi phí vận hành"
      }
  ];

  return (
    <div className="flex-col" style={{ background: '#ffffff', minHeight: '100vh', color: '#0f172a' }}>
      
      {/* Hero Section */}
      <section style={{ 
        padding: '160px 0 100px', 
        textAlign: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.05) 0%, transparent 70%)', filter: 'blur(60px)' }} />
        
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px', position: 'relative', zIndex: 1 }}>
          <div className="status-pill premium" style={{ width: 'fit-content', margin: '0 auto 24px' }}>
            <BookOpen size={14} style={{ marginRight: '8px' }} />
            SUCCESS STORIES
          </div>
          <h1 className="font-display-nexus" style={{ fontSize: 'clamp(42px, 8vw, 72px)', fontWeight: '950', marginBottom: '24px', letterSpacing: '-0.05em', color: '#064e3b', lineHeight: '1' }}>
            Câu chuyện <br/><span style={{ color: '#10b981' }}>Thành công</span>
          </h1>
          <p style={{ fontSize: '20px', color: '#64748b', lineHeight: '1.6', fontWeight: '500' }}>
            Khám phá cách các đối tác nông nghiệp chuyển đổi số cùng AgriSystem để nâng tầm giá trị nông sản Việt.
          </p>
        </div>
      </section>

      {/* Stories Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 120px', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '48px' }}>
          {stories.map((story, index) => (
            <div key={index} className="card-premium group" style={{ padding: 0, overflow: 'hidden', background: '#ffffff', border: '1px solid #f1f5f9', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
              <div style={{ position: 'relative', height: '340px', overflow: 'hidden' }}>
                <img 
                  src={story.image} 
                  alt={story.title} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 1s cubic-bezier(0.16, 1, 0.3, 1)' }} 
                  className="group-hover:scale-105"
                />
                <div style={{ 
                  position: 'absolute', 
                  top: '24px', 
                  left: '24px', 
                  padding: '8px 16px', 
                  background: 'var(--color-primary)', 
                  color: 'white',
                  borderRadius: '12px',
                  fontWeight: '800',
                  fontSize: '13px',
                  boxShadow: '0 10px 20px rgba(6, 78, 59, 0.2)'
                }}>
                  {story.metric}
                </div>
              </div>
              
              <div style={{ padding: '48px' }}>
                <h3 style={{ fontSize: '28px', fontWeight: '900', marginBottom: '20px', color: '#0f172a' }}>{story.title}</h3>
                <div style={{ position: 'relative', marginBottom: '32px', paddingLeft: '24px', borderLeft: '4px solid #10b981' }}>
                  <p style={{ color: '#475569', fontSize: '17px', lineHeight: '1.8', fontStyle: 'italic' }}>
                    "{story.content}"
                  </p>
                </div>
                
                <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center', paddingTop: '32px', borderTop: '1px solid #f1f5f9' }}>
                  <div className="flex-row" style={{ gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={28} color="#10b981" />
                    </div>
                    <div>
                      <div style={{ fontWeight: '900', fontSize: '16px', color: '#0f172a' }}>{story.author}</div>
                      <div style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '600' }}>{story.role}</div>
                    </div>
                  </div>
                  
                  <Link href="/register" className="btn-view-detail" style={{ width: 'auto', padding: '12px 24px', marginTop: 0, fontSize: '14px' }}>
                    Chi tiết <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ background: '#f8fafc', padding: '120px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '64px', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '56px', fontWeight: '950', color: '#10b981', marginBottom: '12px', letterSpacing: '-0.02em' }}>500+</div>
              <div style={{ fontSize: '16px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Hợp tác xã tin dùng</div>
            </div>
            <div>
              <div style={{ fontSize: '56px', fontWeight: '950', color: '#10b981', marginBottom: '12px', letterSpacing: '-0.02em' }}>10k+</div>
              <div style={{ fontSize: '16px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Giao dịch mỗi ngày</div>
            </div>
            <div>
              <div style={{ fontSize: '56px', fontWeight: '950', color: '#10b981', marginBottom: '12px', letterSpacing: '-0.02em' }}>99%</div>
              <div style={{ fontSize: '16px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Khách hàng hài lòng</div>
            </div>
            <div>
              <div style={{ fontSize: '56px', fontWeight: '950', color: '#10b981', marginBottom: '12px', letterSpacing: '-0.02em' }}>24/7</div>
              <div style={{ fontSize: '16px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Hỗ trợ kỹ thuật</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '140px 0', textAlign: 'center', background: '#ffffff' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px' }}>
          <h2 className="font-display-nexus" style={{ fontSize: 'clamp(34px, 6vw, 56px)', fontWeight: '950', marginBottom: '24px', color: '#064e3b', letterSpacing: '-0.04em' }}>Viết tiếp câu chuyện của bạn?</h2>
          <p style={{ fontSize: '20px', color: '#64748b', marginBottom: '48px', fontWeight: '500' }}>Gia nhập hệ sinh thái AgriSystem ngay hôm nay để tối ưu hóa quy trình vận hành và bứt phá doanh thu.</p>
          <div className="flex-row" style={{ gap: '20px', justifyContent: 'center' }}>
            <Link href="/register" className="btn-primary" style={{ padding: '24px 48px', fontSize: '18px', background: '#064e3b', color: 'white', borderRadius: '24px' }}>Bắt đầu ngay</Link>
            <Link href="/partner" style={{ 
              padding: '24px 48px', 
              fontSize: '18px', 
              color: '#0f172a', 
              textDecoration: 'none', 
              border: '1px solid #e2e8f0', 
              borderRadius: '24px',
              fontWeight: '800'
            }}>Tìm hiểu thêm</Link>
          </div>
        </div>
      </section>

    </div>
  );
}
