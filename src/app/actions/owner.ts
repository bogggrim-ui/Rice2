"use server";

import { registry } from "@/application/registry";

const ownerService = registry.ownerService;
const membershipVerificationService = registry.membershipVerificationService;
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";
import { prisma } from "@/infrastructure/database/client";
import bcrypt from "bcryptjs";
import { passwordSchema } from "@/domain/validation/password";
import { MemberVerificationReviewDecision } from "@prisma/client";

async function ensureOwner() {
  const session = await auth();
  if (!session?.user?.id || (session.user.role as string) !== "OWNER") {
    throw new Error("Không có quyền thực hiện hành động này");
  }
  return session;
}

export async function getSystemAnalyticsAction() {
  await ensureOwner();
  return ownerService.getSystemAnalytics();
}

export async function getAdminsAction() {
  console.log("🔍 [OwnerAction] Calling getAdminsAction");
  try {
    await ensureOwner();
    return ownerService.getAdmins();
  } catch (error) {
    console.error("❌ [OwnerAction] Error in getAdminsAction:", error);
    throw error;
  }
}

export async function createAdminAction(formData: FormData) {
  const session = await ensureOwner();
  
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  console.log("📝 [OwnerAction] createAdminAction called for:", email);

  if (!name || !email || !password) {
    throw new Error("Vui lòng điền đầy đủ thông tin");
  }

  try {
    // Validate password complexity
    passwordSchema.parse(password);
  } catch (error) {
    console.error("❌ [OwnerAction] Password validation failed:", error);
    throw new Error("Mật khẩu không hợp lệ. Vui lòng kiểm tra lại yêu cầu bảo mật.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await ownerService.createAdmin(
    {
      name,
      email,
      password: hashedPassword,
    },
    session.user.id
  );

  revalidatePath("/owner/admins");
}

export async function toggleAdminStatusAction(adminId: string, currentStatus: string, _formData: FormData) {
  await ensureOwner();
  
  const newStatus = currentStatus === "APPROVED" ? "SUSPENDED" : "APPROVED";
  await ownerService.updateAdminStatus(adminId, newStatus as any);
  
  revalidatePath("/owner/admins");
}
export async function resetUserPasswordAction(
  userId: string,
  formData: FormData
): Promise<{ success: true } | { error: string }> {
  try {
    await ensureOwner();
  } catch {
    return { error: "Không có quyền thực hiện hành động này." };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!target || target.role !== "ADMIN") {
    return { error: "Chỉ có thể cấp lại mật khẩu cho tài khoản quản trị viên." };
  }

  const newPassword = (formData.get("newPassword") as string)?.trim();
  if (!newPassword) {
    return { error: "Vui lòng nhập mật khẩu mới." };
  }

  try {
    passwordSchema.parse(newPassword);
  } catch {
    return {
      error:
        "Mật khẩu không hợp lệ. Tối thiểu 8 ký tự, gồm chữ hoa, số và ký tự đặc biệt.",
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      requiresPasswordChange: true,
    },
  });

  revalidatePath("/owner/admins");
  return { success: true };
}

export async function deleteAdminAction(
  adminId: string
): Promise<{ success: true } | { error: string }> {
  try {
    await ensureOwner();
  } catch {
    return { error: "Không có quyền thực hiện hành động này." };
  }

  const target = await prisma.user.findUnique({
    where: { id: adminId },
    select: { id: true, role: true },
  });
  if (!target || target.role !== "ADMIN") {
    return { error: "Không tìm thấy quản trị viên." };
  }

  const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
  if (adminCount <= 1) {
    return { error: "Không thể xóa quản trị viên cuối cùng." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.updateMany({
        where: { managedById: adminId },
        data: { managedById: null },
      });
      await tx.user.delete({ where: { id: adminId } });
    });
  } catch (e: unknown) {
    const code = typeof e === "object" && e !== null && "code" in e ? (e as { code?: string }).code : undefined;
    if (code === "P2003") {
      return {
        error:
          "Không thể xóa: tài khoản còn dữ liệu liên quan (đơn hàng, yêu cầu chi trả, …). Hãy khóa tài khoản thay thế.",
      };
    }
    console.error("deleteAdminAction:", e);
    return { error: "Không thể xóa tài khoản. Vui lòng thử lại." };
  }

  revalidatePath("/owner/admins");
  return { success: true };
}

export async function listPendingVerificationsAction() {
  await ensureOwner();
  return membershipVerificationService.listPendingProfiles();
}

export async function listVerifiedUsersForAdminGrantAction() {
  await ensureOwner();
  return prisma.user.findMany({
    where: {
      memberVerificationStatus: "VERIFIED",
      role: { notIn: ["ADMIN", "OWNER"] },
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      memberVerificationStatus: true,
    },
  });
}

export async function ownerReviewVerificationAction(formData: FormData) {
  const session = await ensureOwner();
  const profileId = formData.get("profileId") as string;
  const decision = formData.get("decision") as MemberVerificationReviewDecision;
  const reasonText = (formData.get("reasonText") as string) || undefined;

  if (!profileId || !decision) {
    throw new Error("Thiếu thông tin duyệt");
  }

  await membershipVerificationService.ownerReviewProfile(session.user.id, profileId, decision, {
    reasonText,
  });
  revalidatePath("/owner/verifications");
}

export async function ownerGrantAdminToVerifiedUserAction(targetUserId: string) {
  const session = await ensureOwner();
  await membershipVerificationService.ownerGrantAdmin(session.user.id, targetUserId);
  revalidatePath("/owner/verifications");
  revalidatePath("/owner/admins");
}

export async function ownerRevokeAdminGrantAction(targetUserId: string, reason?: string) {
  const session = await ensureOwner();
  await membershipVerificationService.ownerRevokeAdmin(session.user.id, targetUserId, reason);
  revalidatePath("/owner/verifications");
  revalidatePath("/owner/admins");
}
