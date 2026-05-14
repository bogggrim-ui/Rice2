"use client";

import { useState } from "react";
import { X, UserPlus, Shield, Mail, Phone, Lock, CreditCard, Eye, EyeOff, RefreshCw, Copy, CheckCircle2 } from "lucide-react";
import { createAgencyPartnerAccount } from "@/app/actions/admin";
import { sanitizeUserFacingMessage, userFacingErrorFromUnknown } from "@/lib/user-facing-error";

interface CreatePartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreatePartnerModal({ isOpen, onClose, onSuccess }: CreatePartnerModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const generateSecurePassword = () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let password = "";
    
    // Ensure at least one of each required type
    password += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
    password += "0123456789"[Math.floor(Math.random() * 10)];
    password += "!@#$%^&*()_+"[Math.floor(Math.random() * 12)];
    
    for (let i = 0; i < 9; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    setGeneratedPassword(password);
    setShowPassword(true);
  };

  const copyToClipboard = () => {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const password = generatedPassword || formData.get("password") as string;

    if (!password) {
      setError("Vui lòng nhập hoặc tạo mật khẩu");
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await createAgencyPartnerAccount({
        name: formData.get("name") as string,
        email: formData.get("email") as string,
        phone: formData.get("phone") as string,
        role: "PARTNER",
        creditLimit: 0,
        password: password
      });

      if (result.success) {
        onSuccess();
        onClose();
      } else {
        setError(
          sanitizeUserFacingMessage(result.error, "Không thể tạo tài khoản. Vui lòng thử lại.")
        );
      }
    } catch (err: unknown) {
      setError(userFacingErrorFromUnknown(err, "Không thể tạo tài khoản. Vui lòng thử lại."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-card" style={{ maxWidth: '500px', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="icon-badge-gold">
              <UserPlus size={20} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: '900', color: 'white' }}>Cấp tài khoản CTV mới</h2>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-section">
            <div className="input-group">
              <label><Shield size={14} /> Họ và tên CTV</label>
              <input name="name" required placeholder="Nguyễn Văn A" className="search-input" />
            </div>

            <div className="input-group">
              <label><Mail size={14} /> Email đăng nhập</label>
              <input name="email" type="email" required placeholder="ctv@agrisystem.com" className="search-input" />
            </div>

            <div className="input-group">
              <label><Phone size={14} /> Số điện thoại</label>
              <input name="phone" required placeholder="0901234567" className="search-input" />
            </div>

            <div className="input-group">
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><Lock size={14} /> Mật khẩu ban đầu</span>
                <button 
                  type="button" 
                  onClick={generateSecurePassword}
                  className="text-btn-gold"
                  style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <RefreshCw size={12} /> Tự động tạo
                </button>
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  name="password" 
                  type={showPassword ? "text" : "password"} 
                  required 
                  value={generatedPassword}
                  onChange={(e) => setGeneratedPassword(e.target.value)}
                  placeholder="Mật khẩu bảo mật" 
                  className="search-input" 
                  style={{ paddingRight: '80px' }}
                />
                <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '4px' }}>
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="icon-btn-sm"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button 
                    type="button" 
                    onClick={copyToClipboard}
                    className={`icon-btn-sm ${isCopied ? 'success' : ''}`}
                    disabled={!generatedPassword}
                  >
                    {isCopied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '6px' }}>
                * CTV sẽ bắt buộc phải đổi mật khẩu ngay lần đầu đăng nhập.
              </p>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="cancel-btn">Hủy bỏ</button>
            <button type="submit" disabled={isSubmitting} className="submit-btn-gold">
              {isSubmitting ? "Đang xử lý..." : "Cấp tài khoản"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
