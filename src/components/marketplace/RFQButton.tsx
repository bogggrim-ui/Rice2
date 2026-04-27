"use client";

import { useState } from "react";
import RFQModal from "./RFQModal";

interface RFQButtonProps {
  productId: string;
  productName: string;
  userId: string;
  unit: string;
}

export default function RFQButton({ productId, productName, userId, unit }: RFQButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!userId) return null;

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="btn-request-quote"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
        Yêu cầu báo giá sỉ
      </button>

      {isOpen && (
        <RFQModal 
          productId={productId}
          productName={productName}
          userId={userId}
          unit={unit}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
