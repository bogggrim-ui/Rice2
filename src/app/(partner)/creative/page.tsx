"use client";

import React, { useState } from "react";
import { Copy, Download, Share2, Check } from "lucide-react";

const MATERIALS = [
  {
    id: "1",
    title: "Gạo ST25 Premium — Banner",
    type: "IMAGE",
    url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1000",
    description: "Hình ảnh gạo ST25 chất lượng cao, thích hợp đăng Facebook/Zalo."
  },
  {
    id: "2",
    title: "Nội dung quảng bá Gạo Lứt Bách Thành",
    type: "TEXT",
    content: "🍚 GẠO LỨT BÁCH THÀNH — DINH DƯỠNG VÀNG CHO SỨC KHỎE\n\nBạn đang tìm kiếm loại gạo lứt thơm ngon, mềm dẻo mà vẫn giữ trọn dưỡng chất? Gạo lứt Bách Thành chính là lựa chọn số 1!\n\n✨ Đặc điểm: Hạt dài, màu nâu tự nhiên, vị ngọt thanh.\n✨ Công dụng: Hỗ trợ giảm cân, tốt cho hệ tiêu hóa, kiểm soát đường huyết.\n\n👉 Mua ngay tại: [LINK_AFFILIATE]",
    description: "Mẫu văn bản quảng cáo được tối ưu hóa SEO."
  },
  {
    id: "3",
    title: "Video thu hoạch lúa vụ mùa",
    type: "VIDEO",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    description: "Video quy trình sản xuất thực tế, tăng độ tin cậy cho khách hàng."
  }
];

export default function CreativeHubPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, content: string) => {
    // In a real app, replace [LINK_AFFILIATE] with the user's actual code
    const personalizedContent = content.replace("[LINK_AFFILIATE]", "https://rice.erp/ref/CT12345");
    navigator.clipboard.writeText(personalizedContent);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Creative Hub
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Tài liệu truyền thông dành riêng cho Cộng tác viên. Một cú nhấp chuột để lan tỏa.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MATERIALS.map((item) => (
          <div 
            key={item.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all hover:shadow-xl hover:-translate-y-1"
          >
            {item.type === "IMAGE" && (
              <div className="aspect-video w-full overflow-hidden">
                <img 
                  src={item.url} 
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105" 
                />
              </div>
            )}
            {item.type === "VIDEO" && (
              <div className="aspect-video w-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                 <Share2 className="w-12 h-12 text-slate-400" />
              </div>
            )}
            {item.type === "TEXT" && (
              <div className="p-6 aspect-video bg-slate-50 dark:bg-slate-950/50 flex flex-col justify-center gap-2 overflow-hidden italic text-sm text-slate-600 dark:text-slate-400 line-clamp-4">
                {item.content}
              </div>
            )}

            <div className="p-6 flex flex-col gap-4">
              <div>
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{item.description}</p>
              </div>

              <div className="flex gap-2">
                {item.type === "TEXT" ? (
                  <button 
                    onClick={() => handleCopy(item.id, item.content || "")}
                    className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    {copiedId === item.id ? <Check size={16} /> : <Copy size={16} />}
                    {copiedId === item.id ? "Đã sao chép" : "Sao chép mẫu"}
                  </button>
                ) : (
                  <button className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white dark:text-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity">
                    <Download size={16} />
                    Tải về máy
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const runtime = 'edge';
