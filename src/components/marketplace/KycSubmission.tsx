"use client";

import { useState } from "react";
import { Camera, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { submitKycAction } from "@/app/actions/kyc";
import { userFacingErrorFromUnknown } from "@/lib/user-facing-error";

export function KycSubmission({ currentStatus }: { currentStatus: string }) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(currentStatus === "PENDING");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    
    // Simulate photo URLs for this version
    formData.append("kycFrontUrl", "https://cdn.example.com/kyc/front.jpg");
    formData.append("kycBackUrl", "https://cdn.example.com/kyc/back.jpg");

    try {
      await submitKycAction(formData);
      setSubmitted(true);
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Không thể gửi hồ sơ KYC. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  if (currentStatus === "VERIFIED") {
    return (
      <div className="status-pill success" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
        <CheckCircle size={20} />
        <div className="flex-col" style={{ gap: '2px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '13px', fontWeight: '800' }}>ĐÃ XÁC THỰC DANH TÍNH</span>
          <span style={{ fontSize: '11px', opacity: 0.8, fontWeight: '500', textTransform: 'none' }}>Tài khoản đã đủ điều kiện rút tiền.</span>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="status-pill warning" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
        <AlertCircle size={20} />
        <div className="flex-col" style={{ gap: '2px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '13px', fontWeight: '800' }}>ĐANG CHỜ DUYỆT KYC</span>
          <span style={{ fontSize: '11px', opacity: 0.8, fontWeight: '500', textTransform: 'none' }}>Thông tin đang được kiểm duyệt (Dự kiến 24h).</span>
        </div>
      </div>
    );
  }

  return (
    <div className="kyc-card">
      <h3 className="section-label">Xác thực KYC (CCCD)</h3>
      
      <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '16px' }}>
        <div className="flex-col" style={{ gap: '6px' }}>
          <label className="section-label" style={{ marginBottom: 0, fontSize: '9px', opacity: 0.6 }}>Số CCCD / CMND</label>
          <input 
            type="text" 
            name="kycIdNumber" 
            required 
            placeholder="Ví dụ: 031xxxxxxxx"
            className="input-premium"
          />
        </div>

        <div className="kyc-grid">
          <div className="kyc-upload-btn">
            <Camera size={20} style={{ color: '#94a3b8' }} />
            <span>Mặt trước</span>
          </div>
          <div className="kyc-upload-btn">
            <Upload size={20} style={{ color: '#94a3b8' }} />
            <span>Mặt sau</span>
          </div>
        </div>

        {error && (
          <div className="flex-row" style={{ color: '#e11d48', fontSize: '12px', fontWeight: '600' }}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="btn-primary"
          style={{ width: '100%', borderRadius: '14px', fontSize: '12px' }}
        >
          {loading ? <Loader2 className="animate-spin" size={14} /> : "GỬI YÊU CẦU XÁC THỰC"}
        </button>
      </form>
    </div>
  );
}
