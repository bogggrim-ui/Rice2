"use client";

import { useState } from "react";
import { submitQuotationRequest } from "@/app/actions/b2b";

interface RFQModalProps {
  productId: string;
  productName: string;
  userId: string;
  unit: string;
  onClose: () => void;
}

export default function RFQModal({ productId, productName, userId, unit, onClose }: RFQModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await submitQuotationRequest({
        productId: formData.get("productId") as string,
        quantity: Number(formData.get("quantity")),
        targetPrice: formData.get("targetPrice") ? Number(formData.get("targetPrice")) : undefined,
        notes: formData.get("notes") as string,
        shippingAddress: formData.get("shippingAddress") as string,
      });
      setSuccess(true);
      setTimeout(onClose, 2000);
    } catch (error) {
      console.error(error);
      alert("Gửi yêu cầu thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="rfq-modal animate-in fade-in zoom-in duration-300">
        {success ? (
          <div className="text-center py-8">
            <div className="text-5xl mb-4">✅</div>
            <h2 className="text-2xl font-black text-slate-900">Đã gửi yêu cầu!</h2>
            <p className="text-slate-600">Chúng tôi sẽ liên hệ lại với bạn sớm nhất có thể.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900 mb-1">Yêu cầu báo giá</h2>
                <p className="text-slate-500 text-sm">{productName}</p>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <input type="hidden" name="productId" value={productId} />
              <input type="hidden" name="userId" value={userId} />
              
              <div className="rfq-field">
                <label>Số lượng cần mua ({unit})</label>
                <input type="number" name="quantity" required placeholder="Ví dụ: 1000" min="1" />
              </div>

              <div className="rfq-field">
                <label>Giá mong muốn (VND/{unit}) - Không bắt buộc</label>
                <input type="number" name="targetPrice" placeholder="Ví dụ: 18000" />
              </div>

              <div className="rfq-field">
                <label>Địa chỉ nhận hàng</label>
                <input type="text" name="shippingAddress" placeholder="Tỉnh/Thành phố, Quận/Huyện..." />
              </div>

              <div className="rfq-field">
                <label>Ghi chú thêm</label>
                <textarea name="notes" rows={3} placeholder="Yêu cầu cụ thể về chất lượng, đóng gói..."></textarea>
              </div>

              <div className="rfq-modal-actions">
                <button type="button" onClick={onClose} className="btn-cancel">Hủy</button>
                <button type="submit" disabled={loading} className="btn-submit-rfq">
                  {loading ? "Đang gửi..." : "Gửi yêu cầu ngay"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
