"use client";

import { useState } from "react";
import { Lock, ShieldAlert, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { changePassword } from "@/app/actions/auth";
import { sanitizeUserFacingMessage, userFacingErrorFromUnknown } from "@/lib/user-facing-error";

export function GeneralChangePasswordForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      currentPassword: formData.get("currentPassword") as string,
      newPassword: formData.get("newPassword") as string,
      confirmPassword: formData.get("confirmPassword") as string,
    };

    try {
      const res = await changePassword(data);
      if (res.success) {
        setSuccess(true);
        (e.target as HTMLFormElement).reset();
      } else {
        setError(sanitizeUserFacingMessage(res.error, "Đã xảy ra lỗi"));
      }
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Đã xảy ra lỗi"));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex-col" style={{ gap: '24px', textAlign: 'center', padding: '40px 0' }}>
        <div style={{ width: '64px', height: '64px', background: '#f0fdf4', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
          <CheckCircle2 size={32} />
        </div>
        <div className="flex-col" style={{ gap: '8px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>Thành Công!</h3>
          <p style={{ color: '#64748b', fontSize: '14px' }}>Mật khẩu của bạn đã được cập nhật an toàn.</p>
        </div>
        <button className="btn-primary" onClick={() => setSuccess(false)} style={{ margin: '0 auto' }}>Quay lại</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '24px' }}>
      <div className="flex-col" style={{ gap: '8px' }}>
        <h3 className="flex-row font-display-nexus" style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a', gap: '10px' }}>
           <Lock size={18} className="text-accent" />
           THAY ĐỔI MẬT KHẨU
        </h3>
        <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>Vui lòng nhập mật khẩu hiện tại và mật khẩu mới để cập nhật bảo mật.</p>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: '600', border: '1px solid #fee2e2', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <ShieldAlert size={16} />
          {error}
        </div>
      )}

      <div className="flex-col" style={{ gap: '20px' }}>
        <div className="flex-col" style={{ gap: '8px' }}>
          <label className="section-label">Mật khẩu hiện tại</label>
          <div className="search-container" style={{ padding: '0 16px' }}>
            <Lock size={16} color="#94a3b8" />
            <input 
              name="currentPassword" 
              type={showPasswords ? "text" : "password"} 
              required 
              className="search-input" 
              placeholder="••••••••"
            />
          </div>
        </div>

        <div className="flex-col" style={{ gap: '8px' }}>
          <label className="section-label">Mật khẩu mới</label>
          <div className="search-container" style={{ padding: '0 16px' }}>
            <Lock size={16} color="#94a3b8" />
            <input 
              name="newPassword" 
              type={showPasswords ? "text" : "password"} 
              required 
              className="search-input" 
              placeholder="••••••••"
            />
          </div>
        </div>

        <div className="flex-col" style={{ gap: '8px' }}>
          <label className="section-label">Xác nhận mật khẩu mới</label>
          <div className="search-container" style={{ padding: '0 16px' }}>
            <Lock size={16} color="#94a3b8" />
            <input 
              name="confirmPassword" 
              type={showPasswords ? "text" : "password"} 
              required 
              className="search-input" 
              placeholder="••••••••"
            />
          </div>
        </div>

        <button 
          type="button" 
          onClick={() => setShowPasswords(!showPasswords)}
          style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '12px', fontWeight: '700', cursor: 'pointer', textAlign: 'left', width: 'fit-content' }}
        >
          {showPasswords ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        </button>
      </div>

      <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: '11px', fontWeight: '800', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase' }}>Yêu cầu bảo mật:</p>
        <ul style={{ fontSize: '12px', color: '#94a3b8', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li>Ít nhất 8 ký tự</li>
          <li>Ít nhất 1 chữ hoa, 1 chữ số, 1 ký tự đặc biệt</li>
        </ul>
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="btn-primary" 
        style={{ height: '48px', width: '100%' }}
      >
        {loading ? "Đang xử lý..." : "Cập Nhật Mật Khẩu"}
      </button>
    </form>
  );
}
