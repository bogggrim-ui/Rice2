"use client";

import React from "react";
import { FolderOpen } from "lucide-react";

/**
 * Partner creative assets: no hard-coded sample banners, copy, or affiliate links.
 * Wire this route to CMS or `PartnerAsset`-style tables when those exist.
 */
export default function CreativeHubPage() {
  return (
    <div className="flex-col" style={{ gap: "24px", padding: "32px 24px", maxWidth: "720px", margin: "0 auto" }}>
      <div className="flex-row" style={{ alignItems: "center", gap: "16px" }}>
        <div style={{ padding: "12px", background: "#f0fdf4", borderRadius: "12px", color: "#166534" }}>
          <FolderOpen size={28} />
        </div>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "900", color: "var(--color-text-primary, #0f172a)" }}>
            Kho tài liệu sáng tạo
          </h1>
          <p style={{ color: "var(--color-text-muted, #64748b)", fontWeight: "600", marginTop: "8px" }}>
            Chưa có tài liệu được cấp cho tài khoản của bạn. Không hiển thị mẫu giả hay liên kết giả lập.
          </p>
        </div>
      </div>
      <p style={{ fontSize: "15px", color: "#475569", lineHeight: "1.7" }}>
        Khi admin đăng tài liệu partner (banner, caption, video), chúng sẽ xuất hiện tại đây từ nguồn dữ liệu
        thật.
      </p>
    </div>
  );
}
