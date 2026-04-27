"use server";

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export async function approveUser(userId: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền thực hiện hành động này");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { 
      status: "APPROVED",
      managedById: session.user.id
    } as any,
  });

  revalidatePath("/admin/users/approvals");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/agencies");
  return { success: true };
}

export async function rejectUser(userId: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền thực hiện hành động này");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { status: "REJECTED" } as any,
  });

  revalidatePath("/admin/users/approvals");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/agencies");
  return { success: true };
}

export async function getPendingUsers() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền truy cập");
  }

  return prisma.user.findMany({
    where: { 
      status: "PENDING",
      managedById: session.user.id // Only show users who registered with THIS admin's code
    } as any,
    orderBy: { createdAt: "desc" }
  });
}

export async function getUnassignedPendingUsers() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền truy cập");
  }

  return prisma.user.findMany({
    where: { 
      status: "PENDING",
      managedById: null // Users who registered without a specific admin code
    } as any,
    orderBy: { createdAt: "desc" }
  });
}
export async function createAgencyPartnerAccount(data: {
  name: string;
  email: string;
  phone: string;
  role: "AGENCY" | "PARTNER";
  creditLimit: number;
}) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền thực hiện hành động này");
  }

  const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingUser) return { error: "Email đã được sử dụng" };

  // Generate a temporary password (e.g., Agri@123)
  const tempPassword = "Agri@" + Math.floor(100 + Math.random() * 900);
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: data.role,
      creditLimit: data.creditLimit,
      status: "APPROVED",
      requiresPasswordChange: true,
      managedById: session.user.id
    } as any
  });

  revalidatePath("/admin/agencies");
  return { success: true, tempPassword };
}

export async function updateAgencyCreditLimit(userId: string, newLimit: number) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Không có quyền thực hiện hành động này");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { creditLimit: newLimit } as any
  });

  revalidatePath("/admin/agencies");
  return { success: true };
}
