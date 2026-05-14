'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';

function looksLikeDatabaseFailure(message: string | undefined): boolean {
  if (!message) return false;
  const m = message.toLowerCase();
  return (
    m.includes('prisma') ||
    m.includes('p1001') ||
    m.includes("can't reach database") ||
    m.includes('database server') ||
    m.includes('econnrefused') ||
    m.includes('etimedout') ||
    m.includes('password authentication failed') ||
    m.includes('self signed certificate') ||
    m.includes('ssl')
  );
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const dbHint = useMemo(
    () => looksLikeDatabaseFailure(error?.message) || looksLikeDatabaseFailure(String(error?.cause)),
    [error]
  );

  useEffect(() => {
    console.error('Unhandled Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0c1324] text-white p-6">
      <div className="max-w-md w-full text-center">
        <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 text-red-500">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        
        <h1 className="text-3xl font-black mb-4">Hệ thống gặp sự cố</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Đã có lỗi xảy ra trong quá trình xử lý dữ liệu. 
          Vui lòng thử lại hoặc liên hệ quản trị viên nếu sự cố tiếp diễn.
          {error.digest && <div className="mt-4 text-xs opacity-30 font-mono">Mã lỗi: {error.digest}</div>}
        </p>

        {dbHint && (
          <div
            className="mb-8 text-left text-sm rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-100 px-4 py-3 leading-relaxed"
            role="note"
          >
            <strong className="text-amber-200">Gợi ý (kết nối database):</strong> kiểm tra trên Vercel (hoặc host deploy) các biến{" "}
            <code className="text-xs bg-black/30 px-1 rounded">DATABASE_URL</code> và{" "}
            <code className="text-xs bg-black/30 px-1 rounded">DIRECT_URL</code> có trùng mật khẩu Postgres trên dashboard
            nhà cung cấp DB không; thêm <code className="text-xs bg-black/30 px-1 rounded">?sslmode=require</code> nếu cần;
            đảm bảo project DB không bị pause; redeploy sau khi sửa.
          </div>
        )}

        <div className="flex flex-col gap-4">
          <button
            onClick={() => reset()}
            className="w-full py-4 bg-[#fbbf24] text-[#0c1324] font-black rounded-xl hover:scale-[1.02] transition-transform"
          >
            Thử tải lại trang
          </button>
          
          <Link 
            href="/"
            className="w-full py-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
