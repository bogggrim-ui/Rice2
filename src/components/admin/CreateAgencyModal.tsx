"use client";

import { useState } from "react";
import { X, UserPlus, Shield, Mail, Phone, Lock, CreditCard, Eye, EyeOff, RefreshCw, Copy, CheckCircle2 } from "lucide-react";
import { createAgencyPartnerAccount } from "@/app/actions/admin";
import { sanitizeUserFacingMessage, userFacingErrorFromUnknown } from "@/lib/user-facing-error";

interface CreateAgencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateAgencyModal({ isOpen, onClose }: CreateAgencyModalProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; error?: string } | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";
    
    let generated = "";
    generated += uppercase[Math.floor(Math.random() * uppercase.length)];
    generated += lowercase[Math.floor(Math.random() * lowercase.length)];
    generated += numbers[Math.floor(Math.random() * numbers.length)];
    generated += symbols[Math.floor(Math.random() * symbols.length)];
    
    const allChars = uppercase + lowercase + numbers + symbols;
    for (let i = 0; i < 8; i++) {
      generated += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    const shuffled = generated.split('').sort(() => 0.5 - Math.random()).join('');
    setPassword(shuffled);
    setShowPassword(true);
  };

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      role: formData.get("role") as "AGENCY" | "PARTNER",
      creditLimit: Number(formData.get("creditLimit")),
      password: password,
    };

    try {
      const res = await createAgencyPartnerAccount(data);
      if (res.success) {
        setResult({ success: true });
      } else {
        setResult({
          success: false,
          error: sanitizeUserFacingMessage(
            res.error,
            "Không thể tạo tài khoản. Vui lòng thử lại."
          ),
        });
      }
    } catch (err: unknown) {
      setResult({
        success: false,
        error: userFacingErrorFromUnknown(
          err,
          "Không thể tạo tài khoản. Vui lòng thử lại."
        ),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-modal)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div 
        style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      />
      
      <div className="card-premium" style={{ 
        position: 'relative', width: '100%', maxWidth: '550px', padding: '0',
        maxHeight: '90vh', overflowY: 'auto', overflowX: 'hidden', animation: 'scaleUp 0.3s ease-out' 
      }}>
        <div style={{ padding: '32px', background: 'linear-gradient(135deg, #14532d 0%, #064e3b 100%)', color: 'white' }}>
          <div className="justify-between">
            <div className="flex-row" style={{ gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserPlus size={20} />
              </div>
              <div className="flex-col">
                <h3 style={{ fontSize: '18px', fontWeight: '900' }}>Cấp Tài Khoản Mới</h3>
                <p style={{ fontSize: '11px', opacity: 0.7, fontWeight: '700', textTransform: 'uppercase' }}>Đại lý & Đối tác CTV</p>
              </div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={24} />
            </button>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          {result?.success ? (
            <div className="flex-col" style={{ gap: '24px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', background: '#f0fdf4', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                <Shield size={32} />
              </div>
              <div className="flex-col" style={{ gap: '8px' }}>
                <h4 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>Tạo Thành Công!</h4>
                <p style={{ color: '#64748b', fontSize: '14px' }}>Tài khoản đã được kích hoạt. Người dùng sẽ phải đổi mật khẩu khi đăng nhập lần đầu.</p>
              </div>
              
              <button className="btn-primary" onClick={onClose} style={{ width: '100%' }}>Đóng</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '20px' }}>
              {result?.error && (
                <div style={{ background: '#fef2f2', color: '#ef4444', padding: '12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600' }}>
                  {result.error}
                </div>
              )}

              <div className="flex-row" style={{ gap: '20px', flexWrap: 'wrap' }}>
                <div className="flex-col" style={{ gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Họ và tên</label>
                  <div className="search-container" style={{ padding: '0 16px' }}>
                     <UserPlus size={18} color="#94a3b8" />
                     <input name="name" required type="text" placeholder="Nguyễn Văn A" className="search-input" />
                  </div>
                </div>
                <div className="flex-col" style={{ gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Số điện thoại</label>
                  <div className="search-container" style={{ padding: '0 16px' }}>
                     <Phone size={18} color="#94a3b8" />
                     <input name="phone" required type="tel" placeholder="090 123 4567" className="search-input" />
                  </div>
                </div>
              </div>

              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Email đăng nhập</label>
                <div className="search-container" style={{ padding: '0 16px' }}>
                   <Mail size={18} color="#94a3b8" />
                   <input name="email" required type="email" placeholder="agency@agrisystem.com" className="search-input" />
                </div>
              </div>

              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Thiết lập mật khẩu</label>
                <div className="flex-col" style={{ gap: '10px' }}>
                  <div className="search-container" style={{ padding: '0 16px', position: 'relative' }}>
                    <Lock size={18} color="#94a3b8" />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập hoặc tạo tự động" 
                      className="search-input" 
                      required 
                      style={{ paddingRight: '40px' }}
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: '16px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  <div className="flex-row" style={{ gap: '12px' }}>
                    <button 
                      type="button" 
                      onClick={generatePassword}
                      className="btn-outline"
                      style={{ flex: 1, height: '36px', fontSize: '11px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <RefreshCw size={14} /> TỰ ĐỘNG TẠO
                    </button>
                    <button 
                      type="button" 
                      onClick={copyToClipboard}
                      disabled={!password}
                      className="btn-outline"
                      style={{ 
                        flex: 1, height: '36px', fontSize: '11px', fontWeight: '800', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        color: copied ? '#16a34a' : 'inherit',
                        borderColor: copied ? '#16a34a' : '#e2e8f0'
                      }}
                    >
                      {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                      {copied ? 'ĐÃ SAO CHÉP' : 'SAO CHÉP'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-row" style={{ gap: '20px', flexWrap: 'wrap' }}>
                <div className="flex-col" style={{ gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Loại tài khoản</label>
                  <select name="role" required className="search-input" style={{ width: '100%', height: '44px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0 16px' }}>
                    <option value="AGENCY">Đại Lý (Phân phối)</option>
                    <option value="PARTNER">Cộng tác viên (CTV)</option>
                  </select>
                </div>

                <div className="flex-col" style={{ gap: '8px', flex: 1 }}>
                  <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>Hạn mức tín dụng</label>
                  <div className="search-container" style={{ padding: '0 16px' }}>
                    <CreditCard size={18} color="#94a3b8" />
                    <input name="creditLimit" required type="number" defaultValue="100000000" className="search-input" />
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary" 
                style={{ width: '100%', marginTop: '12px', height: '48px', background: '#14532d' }}
              >
                {loading ? "Đang xử lý..." : "CẤP TÀI KHOẢN NGAY"}
              </button>
            </form>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
