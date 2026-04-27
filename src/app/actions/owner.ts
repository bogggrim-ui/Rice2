"use server";

import { ownerService } from "@/application/use-cases/OwnerService";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
import { prisma } from "@/infrastructure/database/client";
import bcrypt from "bcryptjs";
import { passwordSchema } from "@/domain/validation/password";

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

  // Validate password complexity
  passwordSchema.parse(password);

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
export async function resetUserPasswordAction(userId: string, formData: FormData) {
  await ensureOwner();
  
  const newPassword = formData.get("newPassword") as string;
  if (!newPassword) throw new Error("Vui lòng nhập mật khẩu mới");

  // Validate password complexity
  passwordSchema.parse(newPassword);

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { 
      password: hashedPassword,
      requiresPasswordChange: true // Force them to change it again after reset
    } as any
  });

  return { success: true };
}
