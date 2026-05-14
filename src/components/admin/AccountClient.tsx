"use client";

import { useState } from "react";
import { Lock, ShieldCheck, AlertTriangle, Key, Save } from "lucide-react";
import { changePassword } from "@/app/actions/auth";
import { sanitizeUserFacingMessage, userFacingErrorFromUnknown } from "@/lib/user-facing-error";

export function AccountClient() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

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
      setError(userFacingErrorFromUnknown(err, "Đã xảy ra lỗi hệ thống"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-col" style={{ gap: '32px', maxWidth: '800px' }}>
      <div className="flex-col" style={{ gap: '12px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', letterSpacing: '-1px' }}>Tài Khoản Quản Trị</h1>
        <p style={{ color: '#64748b', fontWeight: '500' }}>Bảo mật thông tin và quản lý quyền truy cập hệ thống của bạn.</p>
      </div>

      <div className="dashboard-grid">
        <div className="col-8">
          <div className="card-premium">
            <div className="flex-row" style={{ marginBottom: '32px', gap: '16px' }}>
              <div style={{ padding: '12px', background: '#f0fdf4', color: '#166534', borderRadius: '14px' }}>
                <Lock size={24} />
              </div>
              <div className="flex-col" style={{ gap: '2px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Thay Đổi Mật Khẩu</h3>
                <p style={{ fontSize: '13px', color: '#64748b' }}>Đảm bảo mật khẩu của bạn mạnh và duy nhất</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex-col" style={{ gap: '24px' }}>
              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Mật khẩu hiện tại</label>
                <div className="search-container" style={{ width: '100%', padding: '0 16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                   <Key size={18} color="#94a3b8" />
                   <input 
                     name="currentPassword" 
                     required 
                     type="password" 
                     className="search-input" 
                     placeholder="Nhập mật khẩu hiện tại"
                   />
                </div>
              </div>

              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Mật khẩu mới</label>
                <div className="search-container" style={{ width: '100%', padding: '0 16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                   <Lock size={18} color="#94a3b8" />
                   <input 
                     name="newPassword" 
                     required 
                     type="password" 
                     className="search-input" 
                     placeholder="Tối thiểu 8 ký tự, bao gồm chữ hoa, số & ký tự đặc biệt"
                   />
                </div>
              </div>

              <div className="flex-col" style={{ gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Xác nhận mật khẩu mới</label>
                <div className="search-container" style={{ width: '100%', padding: '0 16px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                   <ShieldCheck size={18} color="#94a3b8" />
                   <input 
                     name="confirmPassword" 
                     required 
                     type="password" 
                     className="search-input" 
                     placeholder="Nhập lại mật khẩu mới"
                   />
                </div>
              </div>

              {error && (
                <div style={{ 
                  padding: '16px', background: '#fef2f2', border: '1px solid #fee2e2', 
                  borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px', color: '#ef4444' 
                }}>
                  <AlertTriangle size={18} />
                  <p style={{ fontSize: '13px', fontWeight: '600' }}>{error}</p>
                </div>
              )}

              {success && (
                <div style={{ 
                  padding: '16px', background: '#f0fdf4', border: '1px solid #dcfce7', 
                  borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px', color: '#16a34a' 
                }}>
                  <ShieldCheck size={18} />
                  <p style={{ fontSize: '13px', fontWeight: '600' }}>Đổi mật khẩu thành công!</p>
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary" 
                style={{ height: '56px', width: '200px', alignSelf: 'flex-start' }}
              >
                {loading ? "Đang xử lý..." : (
                  <>
                    <Save size={18} />
                    Cập Nhật Mật Khẩu
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="col-4">
          <div className="card-premium" style={{ background: '#f8fafc', borderStyle: 'dashed' }}>
             <h4 style={{ fontSize: '14px', fontWeight: '900', color: '#0f172a', marginBottom: '16px' }}>Quy tắc bảo mật</h4>
             <ul style={{ paddingLeft: '20px', color: '#64748b', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '12px', fontWeight: '500' }}>
               <li>Tối thiểu 8 ký tự</li>
               <li>Ít nhất một chữ cái viết hoa (A-Z)</li>
               <li>Ít nhất một chữ số (0-9)</li>
               <li>Ít nhất một ký tự đặc biệt (@, #, $, ...)</li>
               <li>Không nên trùng với mật khẩu cũ</li>
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
}