"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { initiateStockTransferAction } from "@/app/actions/inventory";

export type WarehouseOption = { id: string; name: string };
export type BatchOption = {
  id: string;
  batchCode: string;
  productName: string;
  warehouseId: string;
  quantity: number;
};

export default function StockTransferForm({
  warehouses,
  batches,
}: {
  warehouses: WarehouseOption[];
  batches: BatchOption[];
}) {
  const router = useRouter();
  const [fromId, setFromId] = useState(warehouses[0]?.id ?? "");
  const [toId, setToId] = useState(warehouses[1]?.id ?? warehouses[0]?.id ?? "");
  const [batchId, setBatchId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const batchesInFrom = useMemo(
    () => batches.filter((b) => b.warehouseId === fromId && b.quantity > 0),
    [batches, fromId]
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setPending(true);
    try {
      const res = await initiateStockTransferAction({
        fromWarehouseId: fromId,
        toWarehouseId: toId,
        batchId,
        quantity,
        notes: notes.trim() || undefined,
      });
      if (res.error) {
        setMsg(res.error);
        return;
      }
      setBatchId("");
      setNotes("");
      router.refresh();
      setMsg("Đã tạo lệnh điều chuyển. Lô đích ở trạng thái IN_TRANSIT — nhận kho khi sẵn sàng.");
    } finally {
      setPending(false);
    }
  }

  if (warehouses.length < 2) {
    return (
      <div className="card-premium" style={{ padding: 24, background: "#fffbeb", border: "1px solid #fde68a" }}>
        <p style={{ fontWeight: 700, color: "#92400e" }}>
          Cần ít nhất <strong>hai kho</strong> trong hệ thống mới điều chuyển được. Hãy thêm kho tại{" "}
          <a href="/admin/inventory/warehouses/new" style={{ textDecoration: "underline" }}>
            Thiết lập kho mới
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-premium flex-col" style={{ gap: 20, padding: 28, maxWidth: 560 }}>
      <h2 style={{ fontSize: 20, fontWeight: 900, color: "var(--color-text-primary)" }}>Tạo lệnh điều chuyển</h2>

      <div className="flex-col" style={{ gap: 8 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Kho nguồn</label>
        <select
          value={fromId}
          onChange={(e) => {
            setFromId(e.target.value);
            setBatchId("");
          }}
          required
          style={{ padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", fontWeight: 600 }}
        >
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-col" style={{ gap: 8 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Kho đích</label>
        <select
          value={toId}
          onChange={(e) => setToId(e.target.value)}
          required
          style={{ padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", fontWeight: 600 }}
        >
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-col" style={{ gap: 8 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
          Lô hàng (AVAILABLE tại kho nguồn)
        </label>
        <select
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          required
          style={{ padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", fontWeight: 600 }}
        >
          <option value="">-- Chọn lô --</option>
          {batchesInFrom.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batchCode} — {b.productName} (còn {b.quantity})
            </option>
          ))}
        </select>
      </div>

      <div className="flex-col" style={{ gap: 8 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Số lượng chuyển</label>
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          required
          style={{ padding: 12, borderRadius: 12, border: "1px solid #e2e8f0", fontWeight: 600 }}
        />
      </div>

      <div className="flex-col" style={{ gap: 8 }}>
        <label style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>Ghi chú (tuỳ chọn)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Biên bản giao nhận…"
          style={{ padding: 12, borderRadius: 12, border: "1px solid #e2e8f0" }}
        />
      </div>

      {msg && (
        <p style={{ fontSize: 14, fontWeight: 600, color: msg.startsWith("Đã") ? "#14532d" : "#b91c1c" }}>{msg}</p>
      )}

      <button
        type="submit"
        disabled={pending || !batchId}
        className="btn-primary"
        style={{ padding: "14px 24px", borderRadius: 14, fontWeight: 800, opacity: pending ? 0.7 : 1 }}
      >
        {pending ? "Đang xử lý…" : "Xác nhận điều chuyển"}
      </button>
    </form>
  );
}
