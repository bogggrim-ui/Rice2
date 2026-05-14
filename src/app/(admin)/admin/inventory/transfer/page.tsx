import Link from "next/link";
import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import StockTransferForm from "./StockTransferForm";

export const dynamic = "force-dynamic";

export default async function AdminInventoryTransferPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const warehouses = await prisma.warehouse.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const batchesRaw = await prisma.batch.findMany({
    where: { status: "AVAILABLE", quantity: { gt: 0 } },
    include: { product: { select: { name: true } } },
    orderBy: { receivedAt: "desc" },
    take: 200,
  });

  const batches = batchesRaw.map((b) => ({
    id: b.id,
    batchCode: b.batchCode,
    productName: b.product.name,
    warehouseId: b.warehouseId,
    quantity: b.quantity,
  }));

  return (
    <div className="flex-col" style={{ gap: 32, padding: "32px 40px", maxWidth: 900 }}>
      <div className="flex-row" style={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "var(--color-text-primary)" }}>Điều chuyển kho</h1>
          <p style={{ color: "var(--color-text-secondary)", marginTop: 8, maxWidth: 520 }}>
            Chọn kho nguồn, kho đích và lô hàng có sẵn. Hệ thống ghi nhận <code>StockTransfer</code> và tạo lô{" "}
            <code>IN_TRANSIT</code> tại kho đích (nhận kho có thể mở rộng sau).
          </p>
        </div>
        <Link
          href="/admin/inventory/warehouses"
          className="btn-action"
          style={{
            background: "white",
            border: "1px solid #e2e8f0",
            padding: "10px 18px",
            borderRadius: 14,
            fontWeight: 800,
            color: "var(--color-text-primary)",
            textDecoration: "none",
          }}
        >
          Danh sách kho
        </Link>
      </div>

      <StockTransferForm warehouses={warehouses} batches={batches} />
    </div>
  );
}
