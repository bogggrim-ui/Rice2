"use server";

import { auth } from "@/infrastructure/auth/auth";
import { registry } from "@/application/registry";
import { revalidatePath } from "next/cache";
import { prisma } from "@/infrastructure/database/client";
import { OrderStatus } from "@prisma/client";

const orderService = registry.orderService;
const emailService = registry.emailService;

export async function createOrderAction(
  items: { productId: string; quantity: number; price: number }[],
  shippingInfo?: { name: string; phone: string; address: string; lat?: number; lon?: number }
) {
  const session = await auth();
  if (!session?.user) throw new Error("Chưa đăng nhập");

  try {
    const order = await orderService.createOrder(session.user.id, items, shippingInfo);
    return { success: true, orderId: order.id };
  } catch (error: any) {
    return { error: error.message };
  }
}

const FULFILLMENT_NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  [OrderStatus.PAID]: OrderStatus.PROCESSING,
  [OrderStatus.PROCESSING]: OrderStatus.SHIPPING,
  [OrderStatus.SHIPPING]: OrderStatus.DELIVERED,
};

export async function advanceFulfillmentOrderAction(orderId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Chưa đăng nhập" };
  if (session.user.role !== "ADMIN" && session.user.role !== "AGENCY") {
    return { error: "Không có quyền" };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Không tìm thấy đơn" };

  const next = FULFILLMENT_NEXT[order.status];
  if (!next) return { error: "Trạng thái đơn không thể chuyển tiếp từ bảng này" };

  await prisma.order.update({
    where: { id: orderId },
    data: { status: next },
  });

  revalidatePath("/agency/fulfillment");
  return { success: true as const };
}

export async function confirmPaymentAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Không có quyền");

  const orderId = formData.get("orderId") as string;
  const referenceCode = formData.get("referenceCode") as string;

  try {
    await orderService.finalizeOrderPayment(orderId, referenceCode);
    
    // Fetch order for email
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true }
    });
    
    if (order?.user?.email) {
      await emailService.sendOrderConfirmation(order.user.email, order.orderNumber, Number(order.finalAmount));
    }

    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/products"); // Update inventory counts in UI
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
