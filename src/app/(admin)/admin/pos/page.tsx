import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import POSClient from "./pos-client";
import "../../admin.css";

export default async function AdminPOSPage() {
  const session = await auth();
  if (!session) redirect("/login");

  // Fetch available products
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      batches: {
        where: { quantity: { gt: 0 } }
      }
    }
  });

  // Calculate stock summaries
  const productsWithStock = products.map(p => ({
    ...p,
    totalStock: p.batches.reduce((sum, b) => sum + b.quantity, 0)
  }));

  return (
    <div className="admin-container">
      <div className="flex flex-col gap-2 mb-8">
        <h1>Bán hàng (POS)</h1>
        <p className="text-slate-500">Tạo đơn hàng nhanh cho khách hàng và đại lý tuyến dưới</p>
      </div>

      <POSClient initialProducts={JSON.parse(JSON.stringify(productsWithStock))} />
    </div>
  );
}
