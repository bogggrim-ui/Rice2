"use server";

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";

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
