"use client";

import { useState } from "react";
import { submitQuotationRequest } from "@/app/actions/b2b";

export default function RFQForm({ 
  productId, 
  productName,
  isOpen,
  onClose 
}: { 
  productId: string; 
  productName: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState(100);
  const [targetPrice, setTargetPrice] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitQuotationRequest({
        productId,
        quantity,
        targetPrice: targetPrice || undefined,
        notes,
      });
      alert("Yêu cầu báo giá của bạn đã được gửi thành công!");
      onClose();
    } catch (error) {
      alert("Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="rfq-modal" onClick={e => e.stopPropagation()}>
        <h2>Yêu cầu báo giá sỉ</h2>
        <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '14px' }}>
          Sản phẩm: <strong>{productName}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="rfq-field">
            <label>Số lượng dự kiến (kg)</label>
            <input 
              type="number" 
              value={quantity} 
              onChange={e => setQuantity(Number(e.target.value))} 
              required 
              min={1}
            />
          </div>

          <div className="rfq-field">
            <label>Giá mong muốn (đ/kg - không bắt buộc)</label>
            <input 
              type="number" 
              value={targetPrice} 
              onChange={e => setTargetPrice(Number(e.target.value))} 
            />
          </div>

          <div className="rfq-field">
            <label>Ghi chú / Yêu cầu đặc biệt</label>
            <textarea 
              rows={3} 
              value={notes} 
              onChange={e => setNotes(e.target.value)}
              placeholder="VD: Yêu cầu đóng gói container 20ft, giao tại cảng Cát Lái..."
            />
          </div>

          <div className="rfq-modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Hủy</button>
            <button type="submit" className="btn-submit-rfq" disabled={isSubmitting}>
              {isSubmitting ? "Đang gửi..." : "Gửi yêu cầu"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
