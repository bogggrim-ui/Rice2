"use server";

import { auth } from "@/infrastructure/auth/auth";
import { OnboardingService } from "@/application/use-cases/OnboardingService";
import { EmailService } from "@/application/services/EmailService";
import { revalidatePath } from "next/cache";
import { prisma } from "@/infrastructure/database/client";

const onboardingService = new OnboardingService();
const emailService = new EmailService();

export async function submitRegistrationAction(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Chưa đăng nhập");

  const referralCode = formData.get("referralCode") as string;
  const taxId = formData.get("taxId") as string;
  const phone = formData.get("phone") as string;

  try {
    // 1. Link to upline if code provided
    if (referralCode) {
      await onboardingService.registerWithReferral(session.user.id, referralCode);
    }

    // 2. Submit KYC
    await onboardingService.submitKyc(session.user.id, taxId, phone);

    revalidatePath("/account");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function approveKycAction(formData: FormData) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Không có quyền");

  const userId = formData.get("userId") as string;
  const newRole = formData.get("role") as "PARTNER" | "AGENCY";

  try {
    await onboardingService.approveKyc(userId, newRole);
    
    // Fetch user details for email
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.email) {
      await emailService.sendWelcomeEmail(user.email, user.name || "Thành viên mới");
    }

    revalidatePath("/admin/kyc");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
