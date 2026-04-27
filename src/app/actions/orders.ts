"use server";

import { auth } from "@/infrastructure/auth/auth";
import { OrderService } from "@/application/use-cases/OrderService";
import { EmailService } from "@/application/services/EmailService";
import { revalidatePath } from "next/cache";
import { prisma } from "@/infrastructure/database/client";
import { redirect } from "next/navigation";

const orderService = new OrderService();
const emailService = new EmailService();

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
