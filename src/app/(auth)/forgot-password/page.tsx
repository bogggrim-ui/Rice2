"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { requestPasswordResetAction } from "@/app/actions/password-reset";
import "../login/login.css";

export default function ForgotPasswordPage() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="login-container">
      <div className="login-right" style={{ maxWidth: 480, margin: "0 auto", padding: "48px 24px" }}>
        <Link
          href="/login"
          className="footer-utility-btn"
          style={{ marginBottom: 24, display: "inline-flex", alignItems: "center", gap: 8 }}
        >
          <ArrowLeft size={16} />
          Quay lại đăng nhập
        </Link>

        <h1 style={{ fontSize: 28, fontWeight: 900, color: "#020a05", marginBottom: 8 }}>Quên mật khẩu</h1>
        <p style={{ color: "#6b7280", fontWeight: 600, marginBottom: 32, fontSize: 14 }}>
          Nhập email hoặc số điện thoại đã đăng ký. Nếu tài khoản hợp lệ, chúng tôi gửi hướng dẫn tới email của bạn.
        </p>

        <form
          className="flex-col"
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
          action={async (formData) => {
            setPending(true);
            setMessage(null);
            const res = await requestPasswordResetAction(formData);
            setMessage(res.message);
            setPending(false);
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label style={{ fontSize: 14, fontWeight: 800, color: "#374151" }}>Email hoặc SĐT</label>
            <div style={{ position: "relative" }}>
              <Mail size={18} style={{ position: "absolute", left: 20, top: 21, color: "#9ca3af" }} />
              <input
                name="identifier"
                type="text"
                required
                placeholder="vd: ban@email.com hoặc 090..."
                className="input-premium-light"
                style={{ paddingLeft: 56, width: "100%" }}
              />
            </div>
          </div>

          {message && (
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#166534",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {message}
            </div>
          )}

          <button type="submit" disabled={pending} className="btn-register-main" style={{ background: "#020a05" }}>
            {pending ? <Loader2 className="animate-spin" size={20} /> : "Gửi hướng dẫn"}
          </button>
        </form>
      </div>
    </div>
  );
}
