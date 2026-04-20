"use server";

import { auth } from "@/infrastructure/auth/auth";
import { OrderService } from "@/application/use-cases/OrderService";
import { revalidatePath } from "next/cache";

const orderService = new OrderService();

export async function completeOrderAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Không có quyền");

  const orderId = formData.get("orderId") as string;

  try {
    await orderService.completeOrder(orderId);
    revalidatePath("/admin/shipments");
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
