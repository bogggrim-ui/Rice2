"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { resetUserPasswordAction, deleteAdminAction } from "@/app/actions/owner";

type Props = { adminId: string; adminName: string | null };

function generateSecurePassword(): string {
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
  return generated
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");
}

export default function AdminRowActions({ adminId, adminName }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [resetOpen, setResetOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const onGenerate = () => {
    setPassword(generateSecurePassword());
    setShowPassword(true);
  };

  const onCopy = () => {
    if (!password) return;
    void navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submitReset = () => {
    startTransition(async () => {
      const fd = new FormData();
      fd.append("newPassword", password);
      const result = await resetUserPasswordAction(adminId, fd);
      if ("error" in result) {
        alert(result.error);
        return;
      }
      setResetOpen(false);
      setPassword("");
      setShowPassword(false);
      router.refresh();
      alert(
        "Đã cấp lại mật khẩu. Quản trị viên sẽ phải đổi mật khẩu khi đăng nhập lần tới."
      );
    });
  };

  const handleDelete = () => {
    const label = adminName?.trim() || adminId;
    if (
      !confirm(
        `Xóa vĩnh viễn quản trị viên "${label}"? Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const result = await deleteAdminAction(adminId);
      if ("error" in result) {
        alert(result.error);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex-col gap-2" style={{ alignItems: "flex-start" }}>
      <div className="flex-row gap-3 items-center flex-wrap">
        <button
          type="button"
          className="btn-icon text-primary"
          title="Cấp lại mật khẩu"
          aria-label="Cấp lại mật khẩu"
          aria-expanded={resetOpen}
          onClick={() => setResetOpen((o) => !o)}
          disabled={isPending}
        >
          <KeyRound size={18} />
        </button>
        <button
          type="button"
          className="btn-icon text-danger"
          title="Xóa tài khoản"
          aria-label="Xóa tài khoản quản trị viên"
          onClick={handleDelete}
          disabled={isPending}
        >
          <Trash2 size={18} />
        </button>
      </div>

      {resetOpen ? (
        <div
          className="flex-col gap-2 p-3 rounded-lg"
          style={{
            border: "1px solid rgba(15, 23, 42, 0.12)",
            background: "#f8fafc",
            minWidth: "min(280px, 70vw)",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569" }}>
            Mật khẩu mới
          </span>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập hoặc tạo mật khẩu"
              className="form-input pr-10 w-full"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-muted hover:text-primary transition-colors"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className="flex-row gap-2 flex-wrap">
            <button
              type="button"
              onClick={onGenerate}
              className="btn-outline flex items-center justify-center gap-2 text-xs py-2 px-3"
            >
              <RefreshCw size={14} /> Tự động tạo
            </button>
            <button
              type="button"
              onClick={onCopy}
              disabled={!password}
              className={`btn-outline flex items-center justify-center gap-2 text-xs py-2 px-3 ${
                copied ? "text-success border-success" : ""
              }`}
            >
              {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
              {copied ? "Đã copy" : "Copy"}
            </button>
          </div>
          <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>
            Tối thiểu 8 ký tự, gồm chữ hoa, số và ký tự đặc biệt.
          </p>
          <div className="flex-row gap-2">
            <button
              type="button"
              className="btn-primary text-sm py-2 px-4"
              onClick={submitReset}
              disabled={isPending || !password.trim()}
            >
              Lưu mật khẩu
            </button>
            <button
              type="button"
              className="btn-outline text-sm py-2 px-4"
              onClick={() => {
                setResetOpen(false);
                setPassword("");
              }}
              disabled={isPending}
            >
              Hủy
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
