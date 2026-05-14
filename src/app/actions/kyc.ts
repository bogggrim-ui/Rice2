"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { registry } from "@/application/registry";
import { computeKycAuditHashes } from "@/lib/identity-audit-hash";

const auditService = registry.auditService;
const fraudService = registry.fraudService;

export type VerifyKycResult = { success: true } | { success: false; error: string };

function safeRevalidate(...paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch (e) {
      console.error("revalidatePath", p, e);
    }
  }
}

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

    safeRevalidate("/account");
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
 * Trả về object (không throw) để tránh lỗi digest / error boundary khi gọi từ client.
 */
export async function verifyKycAction(
  userId: string,
  status: "VERIFIED" | "REJECTED",
  note?: string
): Promise<VerifyKycResult> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN" && session?.user?.role !== "OWNER") {
    return { success: false, error: "Không có quyền thực hiện thao tác này." };
  }

  const adminId = session.user?.id;
  if (!adminId) {
    return { success: false, error: "Phiên đăng nhập không hợp lệ." };
  }

  let verifiedIdentityMetadata: { cccdHash: string; bankHash?: string } | undefined;

  if (status === "VERIFIED") {
    const subject = await prisma.user.findUnique({
      where: { id: userId },
      select: { kycIdNumber: true, bankAccountNumber: true },
    });
    if (!subject?.kycIdNumber?.trim()) {
      return { success: false, error: "Người dùng chưa có số CCCD để duyệt." };
    }
    let cccdHash: string;
    let bankHash: string;
    try {
      const hashes = computeKycAuditHashes(subject.kycIdNumber, subject.bankAccountNumber);
      cccdHash = hashes.cccdHash;
      bankHash = hashes.bankHash;
    } catch (e) {
      console.error("verifyKycAction computeKycAuditHashes", e);
      return {
        success: false,
        error:
          e instanceof Error
            ? e.message
            : "Lỗi cấu hình bảo mật (IDENTITY_AUDIT_PEPPER / AUTH_SECRET).",
      };
    }
    let duplicate: boolean;
    try {
      duplicate = await fraudService.checkIdentityDuplicate(cccdHash, bankHash || null, userId);
    } catch (e) {
      console.error("verifyKycAction checkIdentityDuplicate", e);
      return { success: false, error: "Không thể kiểm tra trùng định danh. Vui lòng thử lại." };
    }
    if (duplicate) {
      return {
        success: false,
        error: "CCCD hoặc số tài khoản ngân hàng trùng với tài khoản đã được xác minh trước đó.",
      };
    }
    verifiedIdentityMetadata = { cccdHash, ...(bankHash ? { bankHash } : {}) };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { kycStatus: status },
    });
  } catch (e) {
    console.error("verifyKycAction user.update", e);
    return { success: false, error: "Không thể cập nhật trạng thái KYC." };
  }

  if (verifiedIdentityMetadata) {
    try {
      await auditService.logAction(
        adminId,
        "IDENTITY_VERIFIED",
        "User",
        userId,
        verifiedIdentityMetadata
      );
    } catch (e) {
      console.error("verifyKycAction audit", e);
    }
  }

  try {
    await prisma.notification.create({
      data: {
        userId,
        title: status === "VERIFIED" ? "KYC đã được duyệt" : "KYC bị từ chối",
        message:
          status === "VERIFIED"
            ? "Tài khoản của bạn hiện đã đủ điều kiện để rút tiền."
            : `Lý do: ${note || "Hình ảnh không rõ ràng"}`,
        type: "INFO",
      },
    });
  } catch (e) {
    console.error("verifyKycAction notification", e);
  }

  safeRevalidate("/admin/kyc", "/admin/agencies", "/account");
  return { success: true };
}
