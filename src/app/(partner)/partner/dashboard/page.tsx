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
  AlertCircle,
  Calendar,
  DollarSign,
  Download,
  LayoutGrid,
  Trophy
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
      colors: ["#10b981", "#fbbf24", "#ffffff"]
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
      {/* Premium Header */}
      <header className="dashboard-header animate-reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <div className="status-pill premium" style={{ marginBottom: '12px' }}>
            <Star size={12} style={{ marginRight: '6px' }} />
            Silver Partner — Season 12
          </div>
          <h1 className="header-title" style={{ fontSize: '36px', fontWeight: '800', color: 'white' }}>
            Hưng thịnh, <span style={{ color: 'var(--color-accent)' }}>Bách Thành!</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}>
            <Activity size={16} color="var(--color-accent)" /> 
            Mục tiêu hôm nay: Vượt ngưỡng 50 đơn hàng.
          </p>
        </div>
        
        <button onClick={triggerConfetti} className="btn-action premium">
          <Zap size={20} fill="currentColor" />
          <span>RÚT TIỀN VỀ VÍ</span>
          <ArrowRight size={18} />
        </button>
      </header>

      {/* Bento Grid Stats */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
        
        {/* Wallet Balance Card */}
        <div className="card-premium animate-reveal delay-1" style={{ background: 'var(--color-bg-dark)', border: '1px solid var(--glass-border)', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(251, 191, 36, 0.1)', color: 'var(--color-accent)', padding: '12px', borderRadius: '16px' }}>
              <Wallet size={24} />
            </div>
            <div className="trend-indicator trend-up">
              <TrendingUp size={12} />
              +2.4M
            </div>
          </div>
          <div className="flex-col" style={{ gap: '4px', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontWeight: '700' }}>SỐ DƯ KHẢ DỤNG</span>
            <h2 style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-accent)' }}>
              {balance.toLocaleString()}đ
            </h2>
          </div>
          <button className="btn-text" style={{ color: 'var(--color-accent)', fontSize: '12px', fontWeight: '800' }}>
            LỊCH SỬ GIAO DỊCH <ChevronRight size={14} style={{ marginLeft: '4px' }} />
          </button>
        </div>

        {/* Sales Progress Card */}
        <div className="card-premium animate-reveal delay-2" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-primary)', padding: '12px', borderRadius: '16px' }}>
              <Trophy size={24} />
            </div>
            <span className="status-pill success">Next Rank: Gold</span>
          </div>
          <div className="flex-col" style={{ gap: '4px', marginBottom: '24px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>TIẾN TRÌNH THĂNG HẠNG</span>
            <h2 style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>
              {salesCount} <span style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>ĐƠN HÀNG</span>
            </h2>
          </div>
          <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ width: '75%', height: '100%', background: 'var(--color-primary)', borderRadius: '4px' }} />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={14} color="var(--color-accent)" /> 
            CÒN 12 ĐƠN NỮA ĐỂ LÊN ĐẠI LÝ VÀNG
          </p>
        </div>

        {/* Network / Team Card */}
        <div className="card-premium animate-reveal delay-3" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '12px', borderRadius: '16px' }}>
              <Users size={24} />
            </div>
            <span className="status-pill premium">Network Hub</span>
          </div>
          <div className="flex-col" style={{ gap: '4px', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)', fontWeight: '700' }}>ĐỘI NGŨ (NETWORK)</span>
            <h2 style={{ fontSize: '36px', fontWeight: '900', color: 'var(--color-text-primary)' }}>
              12 <span style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>THÀNH VIÊN</span>
            </h2>
          </div>
          <div className="flex-row" style={{ marginLeft: '12px' }}>
            {[1,2,3,4].map(i => (
              <div key={i} className="avatar-square" style={{ marginLeft: '-12px', border: '3px solid white', width: '44px', height: '44px' }}>
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="avatar" />
              </div>
            ))}
            <div className="avatar-square" style={{ marginLeft: '-12px', border: '3px solid white', width: '44px', height: '44px', background: 'var(--color-accent)', color: 'var(--color-bg-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '900' }}>
              +8
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        
        {/* Retention / Intelligence Hub - Expanded Bento */}
        <div className="card-premium animate-reveal delay-4" style={{ background: 'white', padding: '32px' }}>
          <div className="flex-row justify-between" style={{ marginBottom: '32px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Target color="var(--color-accent)" size={24} /> Dự báo tái đơn hàng
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>Hỗ trợ bởi Oryza AI Intelligence</p>
            </div>
            <span className="status-pill premium" style={{ background: 'var(--color-bg-dark)', color: 'white' }}>AI POWERED</span>
          </div>
          
          <div className="flex-col" style={{ gap: '16px' }}>
             <RetentionCard name="Nguyễn Thị Lan" product="Gạo ST25 Cao Cấp" daysLeft={3} avatarSeed="Lan" />
             <RetentionCard name="Trần Văn Hùng" product="Gạo Lài Miên Thơm" daysLeft={7} avatarSeed="Hung" />
             <RetentionCard name="Lê Hoàng Nam" product="Gạo Nhật Koshi" daysLeft={12} avatarSeed="Nam" />
             
             <div className="card-premium" style={{ background: '#f8fafc', padding: '24px', display: 'flex', gap: '20px', alignItems: 'flex-start', border: '1px solid #f1f5f9', marginTop: '12px' }}>
               <div style={{ width: '48px', height: '48px', borderRadius: '16px', backgroundColor: 'rgba(251,191,36,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={24} color="var(--color-accent)" />
               </div>
               <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: '1.6', fontWeight: '600' }}>
                 Hệ thống phân tích thói quen tiêu dùng (0.4kg/ngày). 
                 <strong style={{ color: 'var(--color-text-primary)', marginLeft: '4px' }}>Đề xuất:</strong> Gửi tin nhắn chăm sóc khách hàng ngay để duy trì tần suất tái đơn.
               </p>
             </div>
          </div>
        </div>

        {/* Achievements Bento Item */}
        <div className="card-premium animate-reveal delay-5" style={{ background: 'var(--color-bg-dark)', padding: '32px', color: 'white' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
            <Award color="var(--color-accent)" size={24} /> Hệ thống danh vọng
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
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
    <div className="flex-row justify-between" style={{ padding: '20px', background: 'white', border: '1px solid #f1f5f9', borderRadius: '20px', transition: 'all 0.3s ease' }}>
      <div className="flex-row gap-4">
        <div className="avatar-square" style={{ width: '52px', height: '52px', background: '#f8fafc' }}>
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} alt="avatar" />
        </div>
        <div className="flex-col" style={{ gap: '2px' }}>
          <p style={{ fontSize: '16px', fontWeight: '800', color: 'var(--color-text-primary)' }}>{name}</p>
          <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{product}</p>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: '12px', fontWeight: '800', color: isUrgent ? 'var(--color-danger)' : 'var(--color-accent)', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginBottom: '8px' }}>
          {isUrgent && <AlertCircle size={14} />}
          {daysLeft} NGÀY CÒN LẠI
        </div>
        <button className="btn-text" style={{ fontSize: '11px', fontWeight: '800', color: 'var(--color-text-primary)' }}>
          LIÊN HỆ
        </button>
      </div>
    </div>
  );
}

function Badge({ icon, title, active = false, locked = false }: { icon: string, title: string, active?: boolean, locked?: boolean }) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      gap: '12px', 
      padding: '20px 10px', 
      background: active ? 'rgba(255,255,255,0.05)' : 'transparent',
      borderRadius: '20px',
      border: active ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
      opacity: locked ? 0.3 : 1,
      filter: locked ? 'grayscale(100%)' : 'none'
    }}>
      <span style={{ fontSize: '32px', filter: locked ? 'grayscale(1)' : 'none' }}>{icon}</span>
      <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: 'white', textAlign: 'center', letterSpacing: '0.05em' }}>{title}</span>
    </div>
  );
}


