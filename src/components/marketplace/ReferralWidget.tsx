"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";

export function ReferralWidget({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!code || code === "CHƯA TẠO") return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="referral-widget shadow-md" style={{ minWidth: '280px' }}>
      <div className="flex-col" style={{ gap: '4px' }}>
        <span className="section-label">Mã Giới Thiệu</span>
        <code className="font-display-nexus" style={{ 
          fontSize: '18px', 
          fontWeight: '900', 
          color: code !== "CHƯA TẠO" ? '#14532d' : '#94a3b8',
          background: code !== "CHƯA TẠO" ? 'transparent' : '#f1f5f9',
          padding: code !== "CHƯA TẠO" ? '0' : '2px 8px',
          borderRadius: '6px'
        }}>
          {code}
        </code>
      </div>
      <button 
        onClick={handleCopy}
        className="btn-primary" 
        style={{ padding: '12px 18px', fontSize: '12px', opacity: code !== "CHƯA TẠO" ? 1 : 0.5 }}
        disabled={code === "CHƯA TẠO"}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "ĐÃ CHÉP" : "SAO CHÉP"}
      </button>
    </div>
  );
}
