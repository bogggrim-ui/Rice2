"use client";

import React, { useEffect, useState } from "react";
import { 
  Award, 
  TrendingUp, 
  Users, 
  Wallet, 
  ChevronRight, 
  Star, 
  Zap, 
  ArrowRight,
  Target,
  Sparkles,
  Activity,
  AlertCircle
} from "lucide-react";
import confetti from "canvas-confetti";
import "@/app/partner.css";

export default function PartnerDashboard() {
  const [balance, setBalance] = useState(12450000);
  const [salesCount, setSalesCount] = useState(48);

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FFD700", "#FFF", "#4ADE80"]
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
       triggerConfetti();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="partner-container">
      <div className="dot-pattern" style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '24px 24px', pointerEvents: 'none', zIndex: -1 }} />
      
      {/* Header Section */}
      <div className="partner-header">
        <div className="space-y-3">
          <div className="header-status-badge">
            <Star size={12} fill="currentColor" />
            ĐẠI LÝ BẠC — SEASON 12
          </div>
          <h1 className="partner-title">
            Hưng thịnh, <span style={{ color: '#fbbf24' }}>Bách Thành!</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
            <Activity size={16} color="#fbbf24" /> Mục tiêu hôm nay: Vượt ngưỡng 50 đơn hàng.
          </p>
        </div>
        
        <button onClick={triggerConfetti} className="partner-btn-withdraw">
          <Zap size={20} fill="currentColor" />
          <span>RÚT TIỀN VỀ VÍ</span>
          <ArrowRight size={18} />
        </button>
      </div>

      {/* Stats Grid */}
      <div className="partner-stats-grid">
        <div className="stat-glass-card" style={{ borderLeft: '4px solid #fbbf24' }}>
          <div>
            <div className="stat-label">Số dư khả dụng</div>
            <div className="stat-value" style={{ color: '#fbbf24' }}>{balance.toLocaleString()}đ</div>
            <div className="stat-trend">
              <TrendingUp size={14} />
              +2.4M TUẦN NÀY
            </div>
          </div>
          <div style={{ paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <button style={{ background: 'none', border: 'none', color: '#fbbf24', fontSize: '10px', fontWeight: '900', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              LỊCH SỬ GIAO DỊCH <ChevronRight size={12} />
            </button>
          </div>
        </div>

        <div className="stat-glass-card">
          <div>
            <div className="stat-label">Tiến trình thăng hạng</div>
            <div className="stat-value">
              {salesCount} <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', fontWeight: 'bold' }}>ĐƠN</span>
            </div>
            
            <div className="progress-track">
              <div className="progress-fill" style={{ width: '75%' }} />
            </div>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', marginTop: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Target size={12} color="#fbbf24" /> CÒN 12 ĐƠN NỮA ĐỂ LÊN ĐẠI LÝ VÀNG
            </p>
          </div>
        </div>

        <div className="stat-glass-card">
          <div>
            <div className="stat-label">Đội ngũ (Network)</div>
            <div className="stat-value">12 <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', fontWeight: 'bold' }}>THÀNH VIÊN</span></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '32px' }}>
            <div style={{ display: 'flex', marginLeft: '12px' }}>
              {[1,2,3,4].map(i => (
                <div key={i} style={{ width: '40px', height: '40px', borderRadius: '12px', border: '2px solid #020a05', marginLeft: '-12px', overflow: 'hidden', backgroundColor: '#064e3b' }}>
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="avatar" style={{ width: '100%' }} />
                </div>
              ))}
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', border: '2px solid #020a05', marginLeft: '-12px', backgroundColor: 'rgba(251,191,36,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '900', color: '#fbbf24' }}>
                +8
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="partner-dual-grid">
        {/* Retention / Intelligence Hub */}
        <div className="intelligence-hub">
          <div className="hub-header">
            <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Target color="#fbbf24" /> Dự báo tái đơn hàng
            </h3>
            <span style={{ fontSize: '10px', fontWeight: '900', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '6px 12px', borderRadius: '10px' }}>ORYZA AI</span>
          </div>
          
          <div className="retention-list">
             <RetentionCard name="Nguyễn Thị Lan" product="Gạo ST25 Cao Cấp" daysLeft={3} avatarSeed="Lan" />
             <RetentionCard name="Trần Văn Hùng" product="Gạo Lài Miên Thơm" daysLeft={7} avatarSeed="Hung" />
             <RetentionCard name="Lê Hoàng Nam" product="Gạo Nhật Koshi" daysLeft={12} avatarSeed="Nam" />
             
             <div className="ai-suggestion">
               <div style={{ width: '40px', height: '40px', borderRadius: '100px', backgroundColor: 'rgba(251,191,36,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={18} color="#fbbf24" />
               </div>
               <p>
                 Hệ thống phân tích thói quen tiêu dùng (0.4kg/ngày). 
                 <strong style={{ color: 'white', marginLeft: '4px' }}>Đề xuất:</strong> Gửi tin nhắn chăm sóc khách hàng ngay để duy trì tần suất tái đơn.
               </p>
             </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="intelligence-hub" style={{ padding: '32px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <Award color="#fbbf24" /> Hệ thống danh vọng
          </h3>
          
          <div className="badge-grid">
             <Badge icon="🌱" title="Khởi đầu" active />
             <Badge icon="🚀" title="Thần tốc" active />
             <Badge icon="💎" title="Kỷ lục" locked />
             <Badge icon="🤝" title="Đồng đội" active />
             <Badge icon="📦" title="100 Đơn" locked />
             <Badge icon="👑" title="Thủ lĩnh" locked />
           </div>
        </div>
      </div>
    </div>
  );
}

function RetentionCard({ name, product, daysLeft, avatarSeed }: { name: string, product: string, daysLeft: number, avatarSeed: string }) {
  const isUrgent = daysLeft <= 3;
  return (
    <div className="retention-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div className="avatar-box">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} alt="avatar" />
        </div>
        <div>
          <p style={{ fontSize: '14px', fontWeight: '900', color: 'white' }}>{name}</p>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: '800', textTransform: 'uppercase', marginTop: '4px' }}>{product}</p>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: '11px', fontWeight: '900', color: isUrgent ? '#ef4444' : '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', marginBottom: '8px' }}>
          {isUrgent && <AlertCircle size={12} />}
          {daysLeft} NGÀY CÒN LẠI
        </div>
        <button style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontSize: '10px', fontWeight: '900', cursor: 'pointer' }}>
          LIÊN HỆ
        </button>
      </div>
    </div>
  );
}

function Badge({ icon, title, active = false, locked = false }: { icon: string, title: string, active?: boolean, locked?: boolean }) {
  return (
    <div className={`badge-item ${active ? 'active' : ''} ${locked ? 'locked' : ''}`}>
      <span style={{ fontSize: '32px' }}>{icon}</span>
      <span style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: 'white', textAlign: 'center' }}>{title}</span>
    </div>
  );
}

export const runtime = 'edge';
