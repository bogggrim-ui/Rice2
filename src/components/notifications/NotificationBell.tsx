"use client";

import React, { useState } from "react";
import { Bell } from "lucide-react";

export function NotificationBell({ count = 0 }: { count?: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors relative"
      >
        <Bell size={20} className="text-slate-600 dark:text-slate-300" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
            {count}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-4 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-50 p-6 animate-in fade-in zoom-in duration-200">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold">Thông báo</h4>
            <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Mới nhất</span>
          </div>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
             {count === 0 ? (
               <div className="text-center py-8">
                 <p className="text-xs text-slate-400">Không có thông báo mới.</p>
               </div>
             ) : (
               <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl">
                 <div className="text-xs font-bold text-blue-600 mb-1">Hệ thống</div>
                 <p className="text-sm font-medium">Chào mừng bạn đã gia nhập AgriSystem! Hãy bắt đầu chia sẻ link để nhận hoa hồng.</p>
                 <small className="text-[10px] text-slate-400 mt-2 block">Vừa xong</small>
               </div>
             )}
          </div>
          
          <button className="w-full mt-6 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors py-2 border-t border-slate-100 dark:border-slate-800">
            Xem tất cả thông báo
          </button>
        </div>
      )}
    </div>
  );
}

