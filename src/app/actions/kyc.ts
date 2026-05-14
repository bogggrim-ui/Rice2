"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { registry } from "@/application/registry";
import { computeKycAuditHashes } from "@/lib/identity-audit-hash";

const auditService = registry.auditService;
const fraudService = registry.fraudService;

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
    await prisma.user.update({
      where: { id: userId },
      data: {
        kycIdNumber,
        kycFrontUrl,
        kycBackUrl,
        kycStatus: "PENDING"
      }
    });

    const { cccdHash } = computeKycAuditHashes(kycIdNumber, null);
    await auditService.logAction(userId, "KYC_SUBMITTED", "User", userId, { cccdHash });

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
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    throw new Error("Unauthorized");
  }

  let verifiedIdentityMetadata: { cccdHash: string; bankHash?: string } | undefined;

  if (status === "VERIFIED") {
    const subject = await prisma.user.findUnique({
      where: { id: userId },
      select: { kycIdNumber: true, bankAccountNumber: true },
    });
    if (!subject?.kycIdNumber?.trim()) {
      throw new Error("Người dùng chưa có số CCCD để duyệt.");
    }
    const { cccdHash, bankHash } = computeKycAuditHashes(
      subject.kycIdNumber,
      subject.bankAccountNumber
    );
    const duplicate = await fraudService.checkIdentityDuplicate(
      cccdHash,
      bankHash || null,
      userId
    );
    if (duplicate) {
      throw new Error(
        "CCCD hoặc số tài khoản ngân hàng trùng với tài khoản đã được xác minh trước đó."
      );
    }
    verifiedIdentityMetadata = { cccdHash, ...(bankHash ? { bankHash } : {}) };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { kycStatus: status },
  });

  if (verifiedIdentityMetadata) {
    await auditService.logAction(userId, "IDENTITY_VERIFIED", "User", userId, verifiedIdentityMetadata);
  }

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

  revalidatePath("/admin/kyc");
  revalidatePath("/admin/agencies");
  revalidatePath("/account");
  return { success: true };
}
