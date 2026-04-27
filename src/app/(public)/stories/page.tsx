import React from "react";
import { BookOpen, Star, Quote, ArrowRight, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

export default function StoriesPage() {
  const stories = [
    {
      title: "Hợp tác xã Nông nghiệp Xanh",
      author: "Ông Nguyễn Văn A",
      role: "Giám đốc HTX",
      content: "Từ khi áp dụng AgriSystem, chúng tôi đã giảm được 30% thất thoát sau thu hoạch và quản lý được chính xác từng kg lúa của bà con nông dân.",
      image: "https://images.unsplash.com/photo-1595067331635-f140de39b70c?auto=format&fit=crop&q=80&w=800",
      metric: "+30% Năng suất"
    },
    {
      title: "Đại lý Phân phối Miền Tây",
      author: "Bà Trần Thị B",
      role: "Chủ đại lý",
      content: "Việc theo dõi tồn kho và dòng tiền chưa bao giờ dễ dàng đến thế. Hệ thống giúp tôi đưa ra quyết định nhập hàng thông minh hơn.",
      image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=800",
      metric: "-20% Chi phí vận hành"
    }
  ];

  return (
    <div className="flex-col" style={{ background: '#020617', minHeight: '100vh', color: 'white' }}>
      
      {/* Hero Section */}
      <section style={{ 
        padding: '160px 0 100px', 
        textAlign: 'center',
        background: 'radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.15) 0%, transparent 50%)',
        position: 'relative'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '8px 16px', 
            background: 'rgba(16, 185, 129, 0.1)', 
            borderRadius: '100px',
            color: '#10b981',
            fontSize: '14px',
            fontWeight: '700',
            marginBottom: '24px'
          }}>
            <BookOpen size={16} />
            <span>Success Stories</span>
          </div>
          <h1 className="font-display-nexus" style={{ fontSize: '64px', fontWeight: '900', marginBottom: '24px', letterSpacing: '-0.04em' }}>
            Câu chuyện <span style={{ color: '#10b981' }}>Thành công</span>
          </h1>
          <p style={{ fontSize: '20px', color: '#94a3b8', lineHeight: '1.6' }}>
            Khám phá cách các hợp tác xã và đại lý nông nghiệp chuyển đổi số cùng AgriSystem để nâng tầm giá trị nông sản Việt.
          </p>
        </div>
      </section>

      {/* Stories Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto 120px', padding: '0 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '32px' }}>
          {stories.map((story, index) => (
            <div key={index} className="card-premium group" style={{ padding: 0, overflow: 'hidden', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ position: 'relative', height: '300px', overflow: 'hidden' }}>
                <img 
                  src={story.image} 
                  alt={story.title} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }} 
                  className="group-hover:scale-110"
                />
                <div style={{ 
                  position: 'absolute', 
                  bottom: '20px', 
                  left: '20px', 
                  padding: '10px 20px', 
                  background: '#10b981', 
                  borderRadius: '12px',
                  fontWeight: '800',
                  fontSize: '14px',
                  boxShadow: '0 10px 20px rgba(16, 185, 129, 0.3)'
                }}>
                  {story.metric}
                </div>
              </div>
              
              <div style={{ padding: '40px' }}>
                <h3 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '16px' }}>{story.title}</h3>
                <div style={{ position: 'relative', marginBottom: '32px' }}>
                  <Quote size={40} style={{ position: 'absolute', top: '-10px', left: '-10px', opacity: 0.1, color: '#10b981' }} />
                  <p style={{ color: '#94a3b8', lineHeight: '1.8', fontStyle: 'italic', position: 'relative', zIndex: 1 }}>
                    "{story.content}"
                  </p>
                </div>
                
                <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="flex-row" style={{ gap: '12px', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '100px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={24} color="#10b981" />
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '15px' }}>{story.author}</div>
                      <div style={{ fontSize: '13px', color: '#64748b' }}>{story.role}</div>
                    </div>
                  </div>
                  
                  <Link href="/register" style={{ 
                    color: '#10b981', 
                    textDecoration: 'none', 
                    fontWeight: '700', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    fontSize: '14px'
                  }}>
                    Xem chi tiết <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ background: 'rgba(16, 185, 129, 0.03)', padding: '100px 0', borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '48px', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '48px', fontWeight: '900', color: '#10b981', marginBottom: '12px' }}>500+</div>
              <div style={{ fontSize: '16px', color: '#94a3b8' }}>Hợp tác xã tin dùng</div>
            </div>
            <div>
              <div style={{ fontSize: '48px', fontWeight: '900', color: '#10b981', marginBottom: '12px' }}>10k+</div>
              <div style={{ fontSize: '16px', color: '#94a3b8' }}>Giao dịch mỗi ngày</div>
            </div>
            <div>
              <div style={{ fontSize: '48px', fontWeight: '900', color: '#10b981', marginBottom: '12px' }}>99%</div>
              <div style={{ fontSize: '16px', color: '#94a3b8' }}>Khách hàng hài lòng</div>
            </div>
            <div>
              <div style={{ fontSize: '48px', fontWeight: '900', color: '#10b981', marginBottom: '12px' }}>24/7</div>
              <div style={{ fontSize: '16px', color: '#94a3b8' }}>Hỗ trợ kỹ thuật</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '120px 0', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          <h2 className="font-display-nexus" style={{ fontSize: '48px', fontWeight: '900', marginBottom: '24px' }}>Viết tiếp câu chuyện của bạn?</h2>
          <p style={{ fontSize: '18px', color: '#94a3b8', marginBottom: '40px' }}>Gia nhập hệ sinh thái AgriSystem ngay hôm nay để tối ưu hóa quy trình vận hành và bứt phá doanh thu.</p>
          <div className="flex-row" style={{ gap: '16px', justifyContent: 'center' }}>
            <Link href="/register" className="cta-button-gold" style={{ padding: '16px 40px', fontSize: '18px' }}>Bắt đầu ngay</Link>
            <Link href="/partner" style={{ 
              padding: '16px 40px', 
              fontSize: '18px', 
              color: 'white', 
              textDecoration: 'none', 
              border: '1px solid rgba(255,255,255,0.1)', 
              borderRadius: '16px',
              fontWeight: '700'
            }}>Tìm hiểu thêm</Link>
          </div>
        </div>
      </section>

    </div>
  );
}
