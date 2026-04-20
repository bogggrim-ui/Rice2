"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { AuditService } from "@/application/use-cases/AuditService";

const auditService = new AuditService();

/**
 * User submits KYC (Identity card) data.
 */
export async function submitKycAction(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const userId = session.user.id!;
  const kycIdNumber = formData.get("kycIdNumber") as string;
  const kycFrontUrl = formData.get("kycFrontUrl") as string;
  const kycBackUrl = formData.get("kycBackUrl") as string;

  if (!kycIdNumber || !kycFrontUrl || !kycBackUrl) {
    throw new Error("Vui lòng nhập đầy đủ thông tin và hình ảnh CCCD");
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        kycIdNumber,
        kycFrontUrl,
        kycBackUrl,
        kycStatus: "PENDING"
      }
    });

    // Audit log for security
    await auditService.logAction(
      userId,
      "KYC_SUBMITTED",
      "User",
      userId,
      { kycIdNumber }
    );

    revalidatePath("/account");
    return { success: true };
  } catch (error: any) {
    if (error.code === "P2002") {
      throw new Error("Số CCCD này đã được sử dụng bởi một tài khoản khác.");
    }
    throw error;
  }
}

/**
 * Admin verifies or rejects KYC.
 */
export async function verifyKycAction(userId: string, status: "VERIFIED" | "REJECTED", note?: string) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  await prisma.user.update({
    where: { id: userId },
    data: { kycStatus: status }
  });

  // Notify user
  await prisma.notification.create({
    data: {
      userId,
      title: status === "VERIFIED" ? "KYC đã được duyệt" : "KYC bị từ chối",
      message: status === "VERIFIED" 
        ? "Tài khoản của bạn hiện đã đủ điều kiện để rút tiền." 
        : `Lý do: ${note || "Hình ảnh không rõ ràng"}`,
      type: "INFO"
    }
  });

  revalidatePath("/(admin)/kyc");
  revalidatePath("/account");
  return { success: true };
}
