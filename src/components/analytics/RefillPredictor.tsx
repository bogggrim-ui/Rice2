"use client";

import React from "react";
import { Calendar, Droplets } from "lucide-react";

interface RefillData {
  isEstimated: boolean;
  dailyUsageKg?: string;
  daysRemaining?: number;
  refillDate?: Date;
  prediction?: string;
}

export function RefillPredictor({ data }: { data: RefillData }) {
  if (data.isEstimated) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
        <p className="text-sm text-slate-500 italic">{data.prediction}</p>
      </div>
    );
  }

  const isCritical = (data.daysRemaining || 0) < 5;

  return (
    <div className={`p-6 rounded-3xl border transition-all ${
      isCritical 
        ? "bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/30 shadow-lg shadow-red-500/10" 
        : "bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/30"
    }`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3 rounded-2xl ${isCritical ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}`}>
          <Droplets size={20} />
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Dự báo Refill AI</div>
          <div className={`text-2xl font-black ${isCritical ? "text-red-600" : "text-emerald-600"}`}>
            {data.daysRemaining} Ngày
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Calendar size={14} className="text-slate-400" />
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Ngày hết dự kiến: <strong className="text-slate-900 dark:text-white">
              {data.refillDate ? new Date(data.refillDate).toLocaleDateString("vi-VN") : "N/A"}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="text-xs text-slate-500">
            Mức tiêu thụ: <strong>{data.dailyUsageKg}kg / ngày</strong>
          </span>
        </div>
      </div>

      {isCritical && (
        <button className="w-full mt-6 py-3 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-500/20">
          Mua nhanh ngay
        </button>
      )}
    </div>
  );
}
