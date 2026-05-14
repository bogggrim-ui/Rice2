"use server";

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { passwordSchema } from "@/domain/validation/password";

export type AdminMutationResult = { success: true } | { success: false; error: string };

export async function approveUser(userId: string): Promise<AdminMutationResult> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    return { success: false, error: "Không có quyền thực hiện hành động này" };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: "APPROVED",
        managedById: session.user.id,
      } as any,
    });
  } catch (e) {
    console.error("approveUser", e);
    return { success: false, error: "Không thể duyệt tài khoản. Vui lòng thử lại." };
  }

  try {
    revalidatePath("/admin/users/approvals");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/agencies");
  } catch (e) {
    console.error("approveUser revalidatePath", e);
  }
  return { success: true };
}

export async function rejectUser(userId: string): Promise<AdminMutationResult> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    return { success: false, error: "Không có quyền thực hiện hành động này" };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { status: "REJECTED" } as any,
    });
  } catch (e) {
    console.error("rejectUser", e);
    return { success: false, error: "Không thể từ chối tài khoản. Vui lòng thử lại." };
  }

  try {
    revalidatePath("/admin/users/approvals");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/agencies");
  } catch (e) {
    console.error("rejectUser revalidatePath", e);
  }
  return { success: true };
}

/**
 * Đại lý chưa nộp CCCD (kycIdNumber trống) — admin xác nhận vận hành và gắn KYC VERIFIED.
 */
export async function adminWaiveAgencyKycAction(userId: string): Promise<AdminMutationResult> {
  const session = await auth();
  if (!session?.user?.id || (session.user.role !== "ADMIN" && session.user.role !== "OWNER")) {
    return { success: false, error: "Không có quyền thực hiện hành động này" };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, kycStatus: true },
  });

  if (!target || target.role !== "AGENCY") {
    return { success: false, error: "Chỉ áp dụng cho tài khoản đại lý." };
  }

  if (target.kycStatus === "VERIFIED") {
    return { success: true };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { kycStatus: "VERIFIED" } as any,
    });
  } catch (e) {
    console.error("adminWaiveAgencyKycAction", e);
    return { success: false, error: "Không thể cập nhật trạng thái KYC." };
  }

  try {
    const { registry } = await import("@/application/registry");
    await registry.auditService.logAction(session.user.id, "KYC_ADMIN_WAIVED", "User", userId, {});
  } catch (e) {
    console.error("adminWaiveAgencyKycAction audit", e);
  }

  try {
    revalidatePath("/admin/agencies");
  } catch (e) {
    console.error("adminWaiveAgencyKycAction revalidatePath", e);
  }
  return { success: true };
}

export async function getPendingUsers() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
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
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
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
  password?: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  const session = await auth();
  const callerRole = session?.user?.role;

  if (callerRole !== "ADMIN" && callerRole !== "OWNER" && callerRole !== "AGENCY") {
    return { success: false, error: "Không có quyền thực hiện hành động này" };
  }

  if (callerRole === "AGENCY" && data.role !== "PARTNER") {
    return { success: false, error: "Đại lý chỉ có quyền tạo tài khoản Cộng tác viên" };
  }

  if (!session?.user?.id) {
    return { success: false, error: "Phiên làm việc không hợp lệ" };
  }

  const email = data.email.trim().toLowerCase();
  const phone = data.phone.trim();
  if (!email) return { success: false, error: "Email không hợp lệ" };
  if (!phone) return { success: false, error: "Số điện thoại không hợp lệ" };

  const credit = Number(data.creditLimit);
  if (data.role !== "PARTNER" && (!Number.isFinite(credit) || credit < 0)) {
    return { success: false, error: "Hạn mức tín dụng không hợp lệ" };
  }

  if (!data.password) return { success: false, error: "Vui lòng cung cấp mật khẩu" };

  const pwCheck = passwordSchema.safeParse(data.password);
  if (!pwCheck.success) {
    const msg = pwCheck.error.issues[0]?.message;
    return {
      success: false,
      error:
        msg ??
        "Mật khẩu không hợp lệ. Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
    };
  }

  const emailTaken = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true },
  });
  if (emailTaken) {
    return { success: false, error: "Email đã được sử dụng" };
  }

  const phoneTaken = await prisma.user.findFirst({
    where: { phone },
    select: { id: true },
  });
  if (phoneTaken) {
    return { success: false, error: "Số điện thoại đã được sử dụng" };
  }

  try {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    await prisma.user.create({
      data: {
        name: data.name.trim(),
        email,
        phone,
        password: hashedPassword,
        role: data.role,
        creditLimit: data.role === "PARTNER" ? 0 : credit,
        status: "APPROVED",
        requiresPasswordChange: true,
        managedById: callerRole === "ADMIN" || callerRole === "OWNER" ? session.user.id : undefined,
        uplineId: callerRole === "AGENCY" ? session.user.id : undefined,
      } as any,
    });
  } catch (e: unknown) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        const fields = e.meta?.target;
        const t = Array.isArray(fields) ? fields.join(", ") : String(fields ?? "");
        if (t.includes("phone")) return { success: false, error: "Số điện thoại đã được sử dụng" };
        if (t.includes("email")) return { success: false, error: "Email đã được sử dụng" };
        return { success: false, error: "Thông tin trùng với tài khoản khác (email hoặc số điện thoại)." };
      }
    }
    console.error("createAgencyPartnerAccount", e);
    return {
      success: false,
      error: "Không thể tạo tài khoản. Vui lòng thử lại hoặc liên hệ hỗ trợ.",
    };
  }

  revalidatePath("/admin/agencies");
  revalidatePath("/agency/partners");
  return { success: true };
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
