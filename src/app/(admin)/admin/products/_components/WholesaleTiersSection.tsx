"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import { updateProductWholesaleTiers } from "@/app/actions/b2b";

export type TierRow = { minQty: number; price: number };

function normalizeInitial(tiers: { minQty: number; price: number }[]): TierRow[] {
  return (tiers ?? []).map((t) => ({
    minQty: Number(t.minQty),
    price: Number(t.price),
  }));
}

export default function WholesaleTiersSection({
  productId,
  initialTiers,
}: {
  productId: string;
  initialTiers: { minQty: number; price: number }[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState<TierRow[]>(() => normalizeInitial(initialTiers));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRows(normalizeInitial(initialTiers));
    setError(null);
  }, [productId, initialTiers]);

  const addRow = () => {
    setRows((prev) => [...prev, { minQty: 1, price: 0 }]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: keyof TierRow, raw: string) => {
    const num = field === "minQty" ? parseInt(raw, 10) : parseFloat(raw);
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: Number.isFinite(num) ? num : 0 } : r))
    );
  };

  const handleSave = async () => {
    setError(null);
    const invalid = rows.some((r) => r.minQty < 1 || !Number.isFinite(r.price) || r.price <= 0);
    if (rows.length > 0 && invalid) {
      setError("Mỗi dòng cần số lượng tối thiểu ≥ 1 và đơn giá > 0, hoặc xóa hết dòng để gỡ bảng giá sỉ.");
      return;
    }
    setSaving(true);
    try {
      await updateProductWholesaleTiers(
        productId,
        rows.map((r) => ({ minQty: Math.floor(r.minQty), price: r.price }))
      );
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="card-premium"
      style={{
        border: "1px solid #e2e8f0",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        padding: "24px",
      }}
    >
      <div>
        <h3 style={{ fontSize: "18px", fontWeight: "900", color: "#0f172a" }}>Bảng giá bán sỉ (bậc)</h3>
        <p style={{ color: "#64748b", fontSize: "13px", marginTop: "4px" }}>
          Mua từ <strong>minQty</strong> đơn vị (kg/bao…) áp dụng <strong>price</strong> VNĐ mỗi đơn vị. Để trống bằng cách xóa hết dòng và Lưu để gỡ toàn bộ bậc.
        </p>
      </div>

      {rows.length === 0 ? (
        <p style={{ color: "#64748b", fontSize: "14px" }}>Chưa có bậc giá. Nhấn &quot;Thêm bậc&quot; để tạo.</p>
      ) : (
        <div className="flex-col" style={{ gap: "10px" }}>
          <div
            className="flex-row"
            style={{
              gap: "12px",
              fontSize: "10px",
              fontWeight: "800",
              color: "#94a3b8",
              textTransform: "uppercase",
              paddingLeft: "4px",
            }}
          >
            <span style={{ width: "120px" }}>Từ số lượng</span>
            <span style={{ flex: 1 }}>Đơn giá (₫)</span>
            <span style={{ width: "40px" }} />
          </div>
          {rows.map((row, index) => (
            <div key={index} className="flex-row" style={{ gap: "12px", alignItems: "center" }}>
              <input
                type="number"
                min={1}
                value={row.minQty || ""}
                onChange={(e) => updateRow(index, "minQty", e.target.value)}
                style={{
                  width: "120px",
                  padding: "10px 12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "14px",
                }}
              />
              <input
                type="number"
                min={0}
                step="1"
                value={row.price || ""}
                onChange={(e) => updateRow(index, "price", e.target.value)}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "14px",
                }}
              />
              <button
                type="button"
                onClick={() => removeRow(index)}
                title="Xóa dòng"
                style={{
                  padding: "10px",
                  borderRadius: "10px",
                  border: "1px solid #ffe4e6",
                  background: "#fff1f2",
                  color: "#e11d48",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p style={{ color: "#e11d48", fontSize: "13px", fontWeight: "600" }}>{error}</p>
      )}

      <div className="flex-row" style={{ gap: "12px", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={addRow}
          className="btn-secondary"
          style={{
            padding: "12px 18px",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "800",
            cursor: "pointer",
          }}
        >
          <Plus size={18} /> Thêm bậc
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
          style={{
            padding: "12px 22px",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "800",
            cursor: saving ? "wait" : "pointer",
            opacity: saving ? 0.7 : 1,
          }}
        >
          <Save size={18} />
          {saving ? "Đang lưu…" : "Lưu bảng giá sỉ"}
        </button>
      </div>
    </div>
  );
}
