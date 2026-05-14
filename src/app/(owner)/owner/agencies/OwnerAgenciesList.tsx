"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { ResetAgencyPasswordModal } from "@/components/admin/ResetAgencyPasswordModal";

type Row = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  kycStatus: string;
};

export default function OwnerAgenciesList({ agencies }: { agencies: Row[] }) {
  const [resetUser, setResetUser] = useState<{ id: string; name: string | null } | null>(null);

  return (
    <div className="flex-col" style={{ gap: 24, padding: "24px 32px" }}>
      <div>
        <h1 className="font-display-nexus" style={{ fontSize: 32, fontWeight: 900, color: "#0f172a" }}>
          Đại lý — cấp lại mật khẩu
        </h1>
        <p style={{ color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Owner có thể đặt mật khẩu mới cho tài khoản đại lý. Người dùng sẽ phải đổi mật khẩu khi đăng nhập lần tới.
        </p>
      </div>

      <div className="card-premium" style={{ overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
              <th style={{ padding: 12, fontWeight: 800, color: "#64748b" }}>Tên</th>
              <th style={{ padding: 12, fontWeight: 800, color: "#64748b" }}>Email</th>
              <th style={{ padding: 12, fontWeight: 800, color: "#64748b" }}>SĐT</th>
              <th style={{ padding: 12, fontWeight: 800, color: "#64748b" }}>KYC</th>
              <th style={{ padding: 12, fontWeight: 800, color: "#64748b" }} />
            </tr>
          </thead>
          <tbody>
            {agencies.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 32, textAlign: "center", color: "#94a3b8" }}>
                  Chưa có đại lý.
                </td>
              </tr>
            ) : (
              agencies.map((a) => (
                <tr key={a.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: 12, fontWeight: 700 }}>{a.name || "—"}</td>
                  <td style={{ padding: 12 }}>{a.email || "—"}</td>
                  <td style={{ padding: 12 }}>{a.phone || "—"}</td>
                  <td style={{ padding: 12 }}>{a.kycStatus}</td>
                  <td style={{ padding: 12, textAlign: "right" }}>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setResetUser({ id: a.id, name: a.name })}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 14px",
                        fontSize: 12,
                        fontWeight: 900,
                      }}
                    >
                      <KeyRound size={16} />
                      Cấp lại MK
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ResetAgencyPasswordModal isOpen={!!resetUser} onClose={() => setResetUser(null)} user={resetUser} />
    </div>
  );
}
