"use client";

import { useState, useTransition } from "react";
import { ShieldAlert, Loader2, Lock, Mail, TerminalSquare } from "lucide-react";
import "./owner-login.css";

export type LoginOwnerAction = (
  formData: FormData
) => Promise<{ success?: boolean; error?: string } | undefined>;

export function OwnerLoginForm({ loginAction }: { loginAction: LoginOwnerAction }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="owner-login-container">
      <div className="owner-login-card">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            alignItems: "center",
            textAlign: "center",
            marginBottom: "8px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "rgba(59, 130, 246, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#3b82f6",
              marginBottom: "8px",
            }}
          >
            <TerminalSquare size={24} />
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-0.5px" }}>OWNER PORTAL</h1>
          <p style={{ color: "#94a3b8", fontSize: "14px" }}>Restricted Access Area. Authorized Personnel Only.</p>
        </div>

        <div
          style={{
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            padding: "12px",
            borderRadius: "8px",
            display: "flex",
            gap: "12px",
            alignItems: "center",
          }}
        >
          <ShieldAlert size={20} color="#ef4444" />
          <span style={{ fontSize: "13px", color: "#fca5a5", fontWeight: "500", lineHeight: "1.4" }}>
            This portal is strictly for the system owner. All access attempts are logged and monitored.
          </span>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "#fecaca",
              padding: "12px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              lineHeight: 1.45,
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            const formData = new FormData(e.currentTarget);
            startTransition(async () => {
              const result = await loginAction(formData);
              if (result?.success) {
                window.location.href = "/owner/analytics";
              } else if (result?.error) {
                setError(result.error);
              }
            });
          }}
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
        >
          <div className="owner-input-group">
            <label>Master Identifier</label>
            <div className="owner-input-wrap">
              <Mail size={18} aria-hidden />
              <input
                name="identifier"
                type="text"
                placeholder="owner@domain.com"
                className="owner-input"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="owner-input-group">
            <label>Security Key</label>
            <div className="owner-input-wrap">
              <Lock size={18} aria-hidden />
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                className="owner-input"
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={isPending} className="owner-btn">
            {isPending ? <Loader2 className="animate-spin" size={20} /> : "AUTHENTICATE"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            opacity: 0.5,
            fontSize: "11px",
            fontWeight: "700",
            color: "#94a3b8",
            letterSpacing: "0.5px",
            marginTop: "16px",
          }}
        >
          © {new Date().getFullYear()} AGRISYSTEM. ENTERPRISE GRADE SECURITY.
        </div>
      </div>
    </div>
  );
}
