"use server";

import { ownerService } from "@/application/use-cases/OwnerService";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

async function ensureOwner() {
  const session = await auth();
  if ((session?.user?.role as string) !== "OWNER") {
    throw new Error("Không có quyền thực hiện hành động này");
  }
  return session;
}

export async function getSystemAnalyticsAction() {
  await ensureOwner();
  return ownerService.getSystemAnalytics();
}

export async function getAdminsAction() {
  await ensureOwner();
  return ownerService.getAdmins();
}

export async function createAdminAction(formData: FormData) {
  await ensureOwner();
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    throw new Error("Vui lòng điền đầy đủ thông tin");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await ownerService.createAdmin({
    name,
    email,
    password: hashedPassword,
  });

  revalidatePath("/owner/admins");
}

export async function toggleAdminStatusAction(adminId: string, currentStatus: string, _formData: FormData) {
  await ensureOwner();
  
  const newStatus = currentStatus === "APPROVED" ? "SUSPENDED" : "APPROVED";
  await ownerService.updateAdminStatus(adminId, newStatus as any);
  
  revalidatePath("/owner/admins");
}
