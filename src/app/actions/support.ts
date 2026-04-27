
"use server";

import { SupportService } from "@/application/services/SupportService";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
// @ts-ignore
import { TicketStatus, TicketPriority } from "@prisma/client";

const supportService = new SupportService();

export async function createTicketAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const subject = formData.get("subject") as string;
  const message = formData.get("message") as string;
  const priority = formData.get("priority") as TicketPriority;
  const category = formData.get("category") as string;

  await supportService.createTicket({
    userId: session.user.id,
    subject,
    message,
    priority,
    category,
  });

  revalidatePath("/admin/support");
  revalidatePath("/dashboard/support");
}

export async function addTicketMessageAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const ticketId = formData.get("ticketId") as string;
  const message = formData.get("message") as string;
  const isAdmin = formData.get("isAdmin") === "true";

  await supportService.addMessage({
    ticketId,
    senderId: session.user.id,
    message,
    isAdmin,
  });

  revalidatePath(`/admin/support/${ticketId}`);
  revalidatePath(`/dashboard/support/${ticketId}`);
}

export async function updateTicketStatusAction(formData: FormData) {
  const session = await auth();
  // Check if admin (implement your admin check here)
  
  const ticketId = formData.get("ticketId") as string;
  const status = formData.get("status") as TicketStatus;
  const adminNote = formData.get("adminNote") as string;

  await supportService.updateTicketStatus(ticketId, status, adminNote);

  revalidatePath(`/admin/support/${ticketId}`);
  revalidatePath("/admin/support");
}
