"use client";

import React, { useEffect, useState } from "react";
import { Award, TrendingUp, Users, Wallet, ChevronRight, Star, Zap } from "lucide-react";
import confetti from "canvas-confetti";

export default function PartnerDashboard() {
  const [balance, setBalance] = useState(12450000);
  const [salesCount, setSalesCount] = useState(48);

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#2563eb", "#fbbf24", "#10b981"]
    });
  };

  useEffect(() => {
    // Simulate a "Sale Confirmed" notification on first load
    const timer = setTimeout(() => {
       triggerConfetti();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-amber-100 text-amber-600 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Star size={12} fill="currentColor" />
              ĐẠI LÝ BẠC
            </span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Chào buổi sáng, Bách Thành!</h1>
          <p className="text-slate-500 mt-1">Cùng bứt phá doanh thu gạo sạch hôm nay nhé.</p>
        </div>
        <button 
          onClick={triggerConfetti}
          className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center gap-2"
        >
          <Zap size={18} fill="currentColor" />
          Rút tiền về Ví
        </button>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-sm font-semibold text-slate-500">Số dư khả dụng</p>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-2">{balance.toLocaleString()}đ</p>
            <div className="mt-4 flex items-center gap-2 text-emerald-500 text-sm font-bold">
              <TrendingUp size={16} />
              +2.4M tuần này
            </div>
          </div>
          <Wallet className="absolute -bottom-4 -right-4 w-24 h-24 text-slate-50 dark:text-slate-800 transition-transform group-hover:scale-110" />
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Đơn hàng thành công</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2">{salesCount}</p>
          <div className="mt-4 w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: "75%" }} />
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">Còn 12 đơn nữa để lên ĐẠI LÝ VÀNG</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-sm font-semibold text-slate-500">Đội ngũ (Downlines)</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white mt-2">12</p>
          <div className="mt-4 flex -space-x-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200" />
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
              +8
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Customer Retention / Refill Predictor */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-xl flex items-center gap-2">
              <Star className="text-blue-500" />
              Khách hàng cần tái đơn
            </h3>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md uppercase">Dự báo AI</span>
          </div>
          
          <div className="space-y-4">
             <RetentionCard name="Nguyễn Thị Lan" product="Gạo ST25" daysLeft={3} />
             <RetentionCard name="Trần Văn Hùng" product="Gạo Lài Miên" daysLeft={7} />
             <RetentionCard name="Lê Hoàng Nam" product="Gạo Nhật cao cấp" daysLeft={12} />
          </div>
          
          <div className="mt-8 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-xs text-slate-500 italic">
            💡 Dựa trên lượng tiêu thụ trung bình 0.4kg/ngày. Hãy gọi điện nhắc nhở khách hàng để tối ưu doanh số!
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
            <Award className="text-amber-500" />
            Thành tựu của bạn
          </h3>
          <div className="grid grid-cols-3 gap-4">
             <Badge icon="🌱" title="Khởi đầu" active />
             <Badge icon="🚀" title="Thần tốc" active />
             <Badge icon="💎" title="Kỷ lục" />
             <Badge icon="🤝" title="Đồng đội" active />
             <Badge icon="📦" title="100 Đơn" />
             <Badge icon="👑" title="Thủ lĩnh" />
          </div>
        </div>
      </div>
    </div>
  );
}

function RetentionCard({ name, product, daysLeft }: { name: string, product: string, daysLeft: number }) {
  const isUrgent = daysLeft <= 3;
  return (
    <div className="flex justify-between items-center p-4 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-200 transition-all">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${isUrgent ? "bg-red-500 animate-pulse" : "bg-blue-500"}`} />
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-white">{name}</p>
          <p className="text-[10px] text-slate-400 font-medium">{product}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-xs font-black ${isUrgent ? "text-red-500" : "text-blue-600"}`}>- {daysLeft} ngày</p>
        <button className="text-[10px] font-bold text-white bg-slate-800 px-2 py-0.5 rounded-md mt-1">Liên hệ</button>
      </div>
    </div>
  );
}

function Badge({ icon, title, active = false }: { icon: string, title: string, active?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all ${active ? "bg-slate-50 dark:bg-slate-800 scale-100" : "opacity-30 grayscale"}`}>
      <span className="text-3xl">{icon}</span>
      <span className="text-[10px] font-bold uppercase tracking-wider">{title}</span>
    </div>
  );
}
