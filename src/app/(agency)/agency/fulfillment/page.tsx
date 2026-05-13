import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { OrderStatus } from "@prisma/client";
import FulfillmentBoardClient, { type FulfillmentBoardOrder } from "./FulfillmentBoardClient";

const FULFILLMENT_STATUSES: OrderStatus[] = [
  OrderStatus.PAID,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPING,
  OrderStatus.DELIVERED,
];

export default async function AgencyFulfillmentPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "AGENCY" && session.user.role !== "ADMIN") redirect("/");

  const rows = await prisma.order.findMany({
    where: { status: { in: FULFILLMENT_STATUSES } },
    include: {
      items: { include: { product: { select: { name: true } } } },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const initialOrders: FulfillmentBoardOrder[] = rows.map((o) => ({
    orderDbId: o.id,
    id: o.orderNumber,
    status: o.status as FulfillmentBoardOrder["status"],
    items: o.items.map((i) => `${i.quantity}× ${i.product.name}`).join(", "),
    time: formatDistanceToNow(o.updatedAt, { addSuffix: true, locale: vi }),
    total: Number(o.finalAmount),
  }));

  return <FulfillmentBoardClient initialOrders={initialOrders} />;
}
