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
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header & Status Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="bg-accent/10 text-accent text-[10px] font-black px-3 py-1.5 rounded-full border border-accent/20 flex items-center gap-2 tracking-[0.2em] shadow-[0_0_15px_rgba(255,215,0,0.1)]">
              <Star size={12} fill="currentColor" className="text-accent" />
              ĐẠI LÝ BẠC
            </span>
            <span className="text-muted text-[10px] font-bold uppercase tracking-widest">Season 12</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tighter">
            Hưng thịnh, <span className="text-accent text-glow-gold">Bách Thành!</span>
          </h1>
          <p className="text-muted font-medium flex items-center gap-2">
            <Activity className="w-4 h-4 text-accent" /> Mục tiêu hôm nay: Vượt ngưỡng 50 đơn hàng.
          </p>
        </div>
        
        <button 
          onClick={triggerConfetti}
          className="group relative px-8 py-4 bg-accent text-bg-primary rounded-2xl font-bold flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_-5px_rgba(255,215,0,0.4)]"
        >
          <Zap size={20} fill="currentColor" />
          <span className="font-display uppercase tracking-wider text-xs">Rút tiền về Ví</span>
          <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-all" />
        </button>
      </div>

      {/* Main Wealth & Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card p-1 bg-gradient-to-br from-accent/20 to-transparent">
          <div className="bg-bg-secondary/40 backdrop-blur-3xl p-8 rounded-[2.5rem] relative overflow-hidden group h-full flex flex-col justify-between">
            <div className="relative z-10">
              <p className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-2">Số dư khả dụng</p>
              <h2 className="text-4xl font-display font-black text-white text-glow-gold">
                {balance.toLocaleString()}đ
              </h2>
              <div className="mt-4 flex items-center gap-2 text-success text-xs font-black uppercase tracking-widest">
                <TrendingUp size={14} />
                +2.4M Tuần này
              </div>
            </div>
            <Wallet className="absolute -bottom-8 -right-8 w-32 h-32 text-white/5 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6 group-hover:text-accent/10" />
            
            <div className="pt-8 mt-8 border-t border-white/5">
               <button className="text-[10px] font-bold text-accent uppercase tracking-widest hover:underline flex items-center gap-1 group">
                 Lịch sử giao dịch <ChevronRight size={12} className="group-hover:translate-x-1 transition-all" />
               </button>
            </div>
          </div>
        </div>

        <div className="glass-card p-8 bg-gradient-to-b from-white/[0.05] to-transparent flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-2">Tiến trình thăng hạng</p>
            <h2 className="text-4xl font-display font-black text-white">
              {salesCount} <span className="text-xs uppercase text-muted italic font-body font-bold">đơn</span>
            </h2>
          </div>
          
          <div className="space-y-4 pt-10">
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-accent shadow-[0_0_10px_theme(colors.accent)] transition-all duration-1000" style={{ width: "75%" }} />
            </div>
            <p className="text-[10px] text-muted font-bold uppercase tracking-widest flex items-center gap-2">
              <Target size={12} className="text-accent" />
              Còn 12 đơn nữa để lên <span className="text-white">Đại lý Vàng</span>
            </p>
          </div>
        </div>

        <div className="glass-card p-8 bg-gradient-to-br from-white/[0.05] to-transparent flex flex-col justify-between relative overflow-hidden">
          <div>
            <p className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-2">Đội ngũ (Network)</p>
            <h2 className="text-4xl font-display font-black text-white">12 <span className="text-xs uppercase text-muted italic font-body font-bold">chiêu nạp</span></h2>
          </div>
          
          <div className="flex items-center gap-3 pt-10">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-2xl border-2 border-bg-primary bg-bg-secondary flex items-center justify-center text-[10px] font-bold overflow-hidden">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="avatar" />
                </div>
              ))}
              <div className="w-10 h-10 rounded-2xl border-2 border-bg-primary bg-accent/20 backdrop-blur-md text-accent text-[10px] flex items-center justify-center font-black">
                +8
              </div>
            </div>
            <button className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all">
               <ChevronRight size={16} />
            </button>
          </div>
          
          <Sparkles className="absolute top-4 right-4 w-12 h-12 text-accent/5" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Intelligence Hub / Customer Lifecycles */}
        <div className="glass-card bg-gradient-to-b from-white/[0.03] to-transparent p-0 overflow-hidden">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
            <h3 className="text-xl font-display font-bold text-white flex items-center gap-3">
              <Target className="text-accent" />
              Dự báo tái đơn hàng
            </h3>
            <span className="text-[10px] font-black text-accent bg-accent/10 px-3 py-1.5 rounded-xl border border-accent/20 uppercase tracking-widest">Oryza AI</span>
          </div>
          
          <div className="p-8 space-y-6">
             <RetentionCard name="Nguyễn Thị Lan" product="Gạo ST25 Cao Cấp" daysLeft={3} avatarSeed="Lan" />
             <RetentionCard name="Trần Văn Hùng" product="Gạo Lài Miên Thơm" daysLeft={7} avatarSeed="Hung" />
             <RetentionCard name="Lê Hoàng Nam" product="Gạo Nhật Koshi" daysLeft={12} avatarSeed="Nam" />
             
             <div className="mt-4 p-5 bg-accent/5 rounded-[2rem] border border-accent/10 flex gap-4 items-start">
               <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                  <Sparkles size={18} className="text-accent" />
               </div>
               <p className="text-[11px] leading-relaxed text-muted font-medium italic">
                 Hệ thống phân tích thói quen tiêu dùng (0.4kg/ngày). 
                 <span className="text-white font-bold ml-1">Đề xuất:</span> Gửi tin nhắn chăm sóc khách hàng ngay để duy trì tần suất tái đơn.
               </p>
             </div>
          </div>
        </div>

        {/* Status & Achievements */}
        <div className="glass-card p-8 flex flex-col items-center text-center justify-center space-y-10 relative overflow-hidden">
          <div className="relative z-10 w-full">
            <h3 className="text-xl font-display font-bold text-white mb-8 text-left flex items-center gap-3">
              <Award className="text-accent" />
              Hệ thống danh vọng
            </h3>
            <div className="grid grid-cols-3 gap-6">
               <Badge icon="🌱" title="Khởi đầu" active />
               <Badge icon="🚀" title="Thần tốc" active />
               <Badge icon="💎" title="Kỷ lục" />
               <Badge icon="🤝" title="Đồng đội" active />
               <Badge icon="📦" title="100 Đơn" />
               <Badge icon="👑" title="Thủ lĩnh" />
             </div>
          </div>
          
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-accent/5 rounded-full blur-[100px]" />
        </div>
      </div>
    </div>
  );
}

function RetentionCard({ name, product, daysLeft, avatarSeed }: { name: string, product: string, daysLeft: number, avatarSeed: string }) {
  const isUrgent = daysLeft <= 3;
  return (
    <div className="group flex justify-between items-center p-5 rounded-[2rem] border border-white/5 bg-white/[0.01] hover:bg-white/5 transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl bg-bg-secondary border border-white/10 overflow-hidden">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} alt="avatar" />
          </div>
          {isUrgent && <div className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-bg-primary animate-ping" />}
        </div>
        <div>
          <p className="text-sm font-bold text-white group-hover:text-accent transition-colors tracking-tight">{name}</p>
          <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-0.5">{product}</p>
        </div>
      </div>
      <div className="text-right space-y-3">
        <div className={`text-xs font-black flex items-center justify-end gap-1 ${isUrgent ? "text-error" : "text-accent text-glow-gold"}`}>
          {isUrgent && <AlertCircle size={12} />}
          {daysLeft} Ngày còn lại
        </div>
        <button className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all">
          Liên hệ
        </button>
      </div>
    </div>
  );
}

function Badge({ icon, title, active = false }: { icon: string, title: string, active?: boolean }) {
  return (
    <div className={`group flex flex-col items-center gap-3 p-5 rounded-[2rem] transition-all duration-500 border ${active ? "bg-white/[0.03] border-white/10 scale-100 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.5)]" : "opacity-20 grayscale border-transparent hover:opacity-40"}`}>
      <span className={`text-3xl transition-transform duration-500 ${active ? "group-hover:scale-125 group-hover:rotate-12" : ""}`}>{icon}</span>
      <span className="text-[10px] font-black text-white uppercase tracking-widest">{title}</span>
    </div>
  );
}
