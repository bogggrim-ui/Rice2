import Link from "next/link";
import type { CSSProperties } from "react";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { createWarehouseAction } from "@/app/actions/inventory";

export const dynamic = "force-dynamic";

export default async function NewWarehousePage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  return (
    <div className="flex-col" style={{ gap: 24, padding: "40px", maxWidth: 520 }}>
      <div>
        <Link href="/admin/inventory/warehouses" style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>
          ← Quay lại danh sách kho
        </Link>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: "#0f172a", marginTop: 16 }}>Thiết lập kho mới</h1>
        <p style={{ color: "#64748b", marginTop: 8 }}>Tên và địa chỉ tối thiểu; tọa độ có thể bổ sung sau.</p>
      </div>

      <form
        action={async (formData) => {
          "use server";
          const res = await createWarehouseAction(formData);
          if (res?.error) {
            throw new Error(res.error);
          }
          redirect("/admin/inventory/warehouses");
        }}
        className="card-premium flex-col"
        style={{ gap: 20, padding: 28 }}
      >
        <div className="flex-col" style={{ gap: 8 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Tên kho</label>
          <input name="name" required placeholder="Ví dụ: Kho Miền Nam" style={inputStyle} />
        </div>
        <div className="flex-col" style={{ gap: 8 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Địa chỉ</label>
          <textarea name="address" rows={3} placeholder="Số nhà, phường, tỉnh…" style={{ ...inputStyle, resize: "vertical" }} />
        </div>
        <button type="submit" className="btn-primary" style={{ padding: "14px 24px", borderRadius: 14, fontWeight: 800 }}>
          Tạo kho
        </button>
      </form>
    </div>
  );
}

const inputStyle: CSSProperties = {
  padding: 12,
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  fontSize: 14,
};
