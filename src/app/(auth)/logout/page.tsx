"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";
import { Loader2 } from "lucide-react";

export default function LogoutPage() {
  useEffect(() => {
    // Perform sign out and redirect to home
    signOut({ callbackUrl: "/" });
  }, []);

  return (
    <div className="flex-col" style={{ 
      minHeight: '100vh', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: '#f8fafc',
      gap: '24px'
    }}>
      <div className="card-premium" style={{ 
        padding: '40px', 
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px'
      }}>
        <Loader2 className="animate-spin" size={40} style={{ color: '#14532d' }} />
        <div className="flex-col" style={{ gap: '4px' }}>
          <h1 className="font-display-nexus" style={{ fontSize: '24px', fontWeight: '800' }}>
            Đang đăng xuất...
          </h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            Vui lòng đợi trong giây lát khi chúng tôi dọn dẹp phiên làm việc của bạn.
          </p>
        </div>
      </div>
    </div>
  );
}

export const runtime = 'edge';
