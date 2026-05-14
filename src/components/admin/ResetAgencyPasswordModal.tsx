"use client";

import { useState } from "react";
import { X, KeyRound, ShieldCheck, Lock, Eye, EyeOff, RefreshCw } from "lucide-react";
import { resetAgencyPartnerPasswordAction } from "@/app/actions/network-user-password";
import { generateProvisionPassword } from "@/lib/generate-provision-password";
import { sanitizeUserFacingMessage } from "@/lib/user-facing-error";

interface ResetAgencyPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: { id: string; name: string | null } | null;
}

export function ResetAgencyPasswordModal({ isOpen, onClose, user }: ResetAgencyPasswordModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen || !user) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(8px)",
        }}
        onClick={onClose}
      />

      <div
        className="card-premium"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "420px",
          padding: "0",
          maxHeight: "90vh",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        <div style={{ padding: "24px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
          <div className="justify-between">
            <div className="flex-row" style={{ gap: "12px" }}>
              <KeyRound size={20} className="text-accent" />
              <h3 style={{ fontSize: "16px", fontWeight: "900", color: "#0f172a" }}>Cấp lại mật khẩu</h3>
            </div>
            <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
              <X size={20} />
            </button>
          </div>
        </div>

        <div style={{ padding: "32px" }}>
          {success ? (
            <div className="flex-col" style={{ gap: "16px", textAlign: "center", alignItems: "center" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  background: "#f0fdf4",
                  color: "#16a34a",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShieldCheck size={24} />
              </div>
              <p style={{ fontWeight: "800", color: "#14532d" }}>
                Đã cập nhật mật khẩu. Người dùng sẽ phải đổi mật khẩu khi đăng nhập lần tới.
              </p>
              <button type="button" className="btn-primary" style={{ width: "100%", height: "44px" }} onClick={onClose}>
                Đóng
              </button>
            </div>
          ) : (
            <form
              className="flex-col"
              style={{ gap: "20px" }}
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                setError(null);
                const fd = new FormData();
                fd.set("newPassword", password);
                const res = await resetAgencyPartnerPasswordAction(user.id, fd);
                if ("success" in res && res.success) {
                  setSuccess(true);
                } else {
                  setError(
                    sanitizeUserFacingMessage(
                      "error" in res ? res.error : "Không thể cập nhật mật khẩu.",
                      "Không thể cập nhật mật khẩu."
                    )
                  );
                }
                setLoading(false);
              }}
            >
              <div className="flex-col" style={{ gap: "4px" }}>
                <label style={{ fontSize: "11px", fontWeight: "800", color: "#94a3b8", textTransform: "uppercase" }}>
                  Tài khoản
                </label>
                <p style={{ fontWeight: "900", color: "#0f172a" }}>{user.name || user.id.slice(0, 8)}</p>
              </div>

              <div className="flex-col" style={{ gap: "8px" }}>
                <label style={{ fontSize: "11px", fontWeight: "800", color: "#64748b" }}>Mật khẩu mới</label>
                <div className="search-container" style={{ padding: "0 16px", position: "relative" }}>
                  <Lock size={18} color="#94a3b8" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(ev) => setPassword(ev.target.value)}
                    className="search-input"
                    required
                    autoComplete="new-password"
                    placeholder="Tối thiểu 8 ký tự, chữ hoa, thường, số, ký tự đặc biệt"
                    style={{ paddingRight: "88px" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "48px",
                      background: "none",
                      border: "none",
                      color: "#94a3b8",
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword(generateProvisionPassword());
                      setShowPassword(true);
                    }}
                    style={{
                      position: "absolute",
                      right: "12px",
                      background: "none",
                      border: "none",
                      color: "#14532d",
                      cursor: "pointer",
                    }}
                    title="Tạo mật khẩu"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>

              {error && <p style={{ color: "#ef4444", fontSize: "12px", fontWeight: "600" }}>{error}</p>}

              <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", height: "44px" }}>
                {loading ? "Đang lưu..." : "Lưu mật khẩu"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
