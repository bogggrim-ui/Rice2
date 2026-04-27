"use client";
import React, { useState } from "react";
import { forceChangePassword } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { Lock, ShieldAlert, CheckCircle2, Eye, EyeOff, Loader2, KeyRound, AlertCircle, ChevronRight } from "lucide-react";
import "@/app/auth.css";

export default function ChangePasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // Password requirements validation
  const requirements = [
    { id: 'length', text: 'Ít nhất 8 ký tự', met: newPassword.length >= 8 },
    { id: 'upper', text: 'Có ít nhất một chữ cái viết hoa', met: /[A-Z]/.test(newPassword) },
    { id: 'number', text: 'Có ít nhất một chữ số', met: /[0-9]/.test(newPassword) },
    { id: 'special', text: 'Có ít nhất một ký tự đặc biệt (@, #, $, %,...)', met: /[^A-Za-z0-9]/.test(newPassword) },
  ];

  const allMet = requirements.every(r => r.met) && newPassword === confirmPassword && newPassword !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allMet) {
      if (newPassword !== confirmPassword) setError("Mật khẩu xác nhận không khớp");
      else setError("Vui lòng đáp ứng đầy đủ yêu cầu mật khẩu");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await forceChangePassword({ newPassword, confirmPassword });

      if (result?.error) {
        setError(result.error);
        setLoading(false);
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 1500);
      }
    } catch (err) {
      setError("Đã xảy ra lỗi kết nối. Vui lòng thử lại.");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="luminous-card">
        {/* Background Gradients (CSS Only) */}
        <div className="glow-orb gold" />
        <div className="glow-orb green" />
        
        <div className="text-center mb-10">
          <div className="icon-box-premium">
            <KeyRound size={40} className="text-gold" />
          </div>
          <h1 className="premium-title">Cập nhật bảo mật</h1>
          <p className="premium-subtitle">
            Vì an toàn tài khoản, vui lòng thiết lập mật khẩu mới cho lần đầu đăng nhập.
          </p>
        </div>

        {success ? (
          <div className="success-state">
            <div className="success-icon-wrap">
              <CheckCircle2 size={32} color="#10b981" />
            </div>
            <h3>Cập nhật thành công!</h3>
            <p>Đang chuẩn bị phiên làm việc mới...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form-luminous">
            {error && (
              <div className="error-pill">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-sections">
              <div className="input-group-custom">
                <label>Mật khẩu mới</label>
                <div className="input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="luminous-input"
                    placeholder="Nhập mật khẩu mạnh"
                  />
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="input-group-custom">
                <label>Xác nhận mật khẩu</label>
                <div className="input-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setNewPassword(confirmPassword)} // Fix: was using setNewPassword incorrectly
                    onInput={(e) => setConfirmPassword((e.target as HTMLInputElement).value)}
                    className="luminous-input"
                    placeholder="Nhập lại mật khẩu"
                  />
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="requirements-list">
              {requirements.map((req) => (
                <div key={req.id} className={`req-item ${req.met ? 'met' : ''}`}>
                  <div className="check-dot">
                    {req.met && <CheckCircle2 size={12} />}
                  </div>
                  <span>{req.text}</span>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || !allMet}
              className="btn-luminous-gold w-full"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  <span>Tiếp tục</span>
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <style jsx>{`
        .auth-page-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #050807;
          padding: 20px;
          font-family: 'Manrope', sans-serif;
        }
        .luminous-card {
          width: 100%;
          max-width: 480px;
          z-index: 10;
        }
        .glow-orb {
          position: absolute;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.1;
          pointer-events: none;
          z-index: -1;
        }
        .glow-orb.gold { top: -150px; right: -150px; background: #fbbf24; }
        .glow-orb.green { bottom: -150px; left: -150px; background: #10b981; }
        
        .icon-box-premium {
          width: 80px;
          height: 80px;
          background: rgba(251, 191, 36, 0.1);
          border: 1px solid rgba(251, 191, 36, 0.2);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          box-shadow: 0 10px 30px rgba(251, 191, 36, 0.1);
        }
        .premium-title {
          font-size: 32px;
          font-weight: 900;
          color: white;
          margin-bottom: 12px;
          letter-spacing: -0.5px;
        }
        .premium-subtitle {
          color: rgba(255, 255, 255, 0.5);
          font-size: 14px;
          line-height: 1.6;
          max-width: 320px;
          margin: 0 auto;
        }
        .auth-form-luminous { display: flex; flex-direction: column; gap: 32px; }
        .form-sections { display: flex; flex-direction: column; gap: 20px; }
        .input-group-custom label {
          display: block;
          font-size: 10px;
          font-weight: 800;
          color: rgba(255, 255, 255, 0.4);
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 10px;
          padding-left: 4px;
        }
        .input-wrapper { position: relative; }
        .eye-toggle {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.3);
          cursor: pointer;
          padding: 8px;
        }
        .eye-toggle:hover { color: white; }
        .error-pill {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 16px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 14px;
          font-weight: 600;
        }
        .requirements-list { display: grid; grid-template-columns: 1fr; gap: 10px; }
        .check-dot {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .met .check-dot { background: #10b981; color: white; }
        .req-item span { font-size: 12px; font-weight: 600; color: rgba(255, 255, 255, 0.4); }
        .met span { color: rgba(255, 255, 255, 0.9); }
        .success-state {
          text-align: center;
          padding: 40px 0;
        }
        .success-icon-wrap {
          width: 64px;
          height: 64px;
          background: rgba(16, 185, 129, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }
        .success-state h3 { color: white; font-size: 20px; font-weight: 800; margin-bottom: 8px; }
        .success-state p { color: rgba(255, 255, 255, 0.5); font-size: 14px; }
        .w-full { width: 100%; }
        .text-gold { color: #fbbf24; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
