"use client";

import { useState } from "react";
import RFQForm from "./RFQForm";

export default function B2BProductActions({ 
  productId, 
  productName, 
  totalStock 
}: { 
  productId: string; 
  productName: string;
  totalStock: number;
}) {
  const [isRFQOpen, setIsRFQOpen] = useState(false);

  return (
    <>
      <div className="pd-actions" style={{ flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '16px', width: '100%' }}>
          <button className="btn-buy-now" disabled={totalStock <= 0} style={{ flex: 1 }}>
            {totalStock > 0 ? "Mua Ngay" : "Hết hàng"}
          </button>
          
          <button className="btn-ref" style={{ flex: '0 0 60px', padding: '16px' }}>
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
          </button>
        </div>

        <button 
          className="btn-request-quote" 
          onClick={() => setIsRFQOpen(true)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          Nhận báo giá sỉ (RFQ)
        </button>
      </div>

      <RFQForm 
        productId={productId} 
        productName={productName}
        isOpen={isRFQOpen} 
        onClose={() => setIsRFQOpen(false)} 
      />
    </>
  );
}
