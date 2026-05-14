"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, Lock, ArrowLeft } from "lucide-react";
import { resetPasswordWithTokenAction } from "@/app/actions/password-reset";
import "../login/login.css";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <p style={{ color: "#b45309", fontWeight: 600 }}>
        Thiếu liên kết hợp lệ. Hãy mở đúng URL trong email hoặc{" "}
        <Link href="/forgot-password" style={{ color: "#059669", fontWeight: 800 }}>
          yêu cầu gửi lại
        </Link>
        .
      </p>
    );
  }

  return (
    <form
      className="flex-col"
      style={{ display: "flex", flexDirection: "column", gap: 20 }}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setError(null);
        const form = e.currentTarget;
        const fd = new FormData(form);
        fd.set("token", token);
        const res = await resetPasswordWithTokenAction(fd);
        if ("success" in res && res.success) {
          setDone(true);
        } else {
          setError("error" in res ? res.error : "Không thể đặt lại mật khẩu.");
        }
        setPending(false);
      }}
    >
      <input type="hidden" name="token" value={token} />

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 14, fontWeight: 800, color: "#374151" }}>Mật khẩu mới</label>
        <div style={{ position: "relative" }}>
          <Lock size={18} style={{ position: "absolute", left: 20, top: 21, color: "#9ca3af" }} />
          <input
            name="newPassword"
            type="password"
            required
            autoComplete="new-password"
            className="input-premium-light"
            style={{ paddingLeft: 56, width: "100%" }}
            placeholder="••••••••"
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <label style={{ fontSize: 14, fontWeight: 800, color: "#374151" }}>Xác nhận mật khẩu</label>
        <div style={{ position: "relative" }}>
          <Lock size={18} style={{ position: "absolute", left: 20, top: 21, color: "#9ca3af" }} />
          <input
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            className="input-premium-light"
            style={{ paddingLeft: 56, width: "100%" }}
            placeholder="••••••••"
          />
        </div>
      </div>

      {error && (
        <div style={{ padding: 12, borderRadius: 8, background: "#fef2f2", color: "#dc2626", fontSize: 13, fontWeight: 600 }}>
          {error}
        </div>
      )}

      {done ? (
        <p style={{ color: "#166534", fontWeight: 800 }}>
          Đã đặt lại mật khẩu.{" "}
          <Link href="/login" style={{ color: "#059669" }}>
            Đăng nhập
          </Link>
        </p>
      ) : (
        <button type="submit" disabled={pending} className="btn-register-main" style={{ background: "#020a05" }}>
          {pending ? <Loader2 className="animate-spin" size={20} /> : "Lưu mật khẩu mới"}
        </button>
      )}
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="login-container">
      <div className="login-right" style={{ maxWidth: 480, margin: "0 auto", padding: "48px 24px" }}>
        <Link
          href="/login"
          className="footer-utility-btn"
          style={{ marginBottom: 24, display: "inline-flex", alignItems: "center", gap: 8 }}
        >
          <ArrowLeft size={16} />
          Đăng nhập
        </Link>

        <h1 style={{ fontSize: 28, fontWeight: 900, color: "#020a05", marginBottom: 8 }}>Đặt lại mật khẩu</h1>
        <p style={{ color: "#6b7280", fontWeight: 600, marginBottom: 32, fontSize: 14 }}>
          Nhập mật khẩu mới (tối thiểu 8 ký tự, gồm chữ hoa, thường, số và ký tự đặc biệt).
        </p>

        <Suspense fallback={<p style={{ color: "#64748b" }}>Đang tải…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
