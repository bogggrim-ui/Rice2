import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { getFirstImage } from "@/lib/image-utils";
import AgencyPOSClient, { type AgencyPosProduct } from "./AgencyPOSClient";

export default async function AgencyPOSPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "AGENCY" && session.user.role !== "ADMIN") redirect("/");

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      batches: {
        where: { status: "AVAILABLE", quantity: { gt: 0 } },
        select: { quantity: true },
      },
    },
    orderBy: { name: "asc" },
    take: 200,
  });

  const rows: AgencyPosProduct[] = products.map((p) => {
    const batchStock = p.batches.reduce((s, b) => s + b.quantity, 0);
    const stock = batchStock > 0 ? batchStock : Math.round(p.virtualQuantity);
    return {
      id: p.id,
      name: p.name,
      price: Number(p.basePrice),
      img: getFirstImage(p.images),
      stock,
      barcode: p.sku,
    };
  });

  return <AgencyPOSClient products={rows} />;
}
