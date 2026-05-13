"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { registry } from "@/application/registry";
import bcrypt from "bcryptjs";
import { changePasswordSchema } from "@/domain/validation/password";

const auditService = registry.auditService;

/**
 * Updates basic profile information.
 */
export async function updateProfileAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const image = formData.get("image") as string;

  try {
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        name, 
        phone,
        image
      }
    });

    await auditService.logAction(
      user.id,
      "PROFILE_UPDATED",
      "User",
      user.id,
      { fields: ["name", "phone", "image"] }
    );

    revalidatePath("/account");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Changes user password.
 * NOTE: In a real app, use bcrypt/argon2 to hash passwords.
 */
export async function changePasswordAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  try {
    const validatedData = changePasswordSchema.parse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || !user.password) return { error: "User not found" };

    const isMatch = await bcrypt.compare(validatedData.currentPassword, user.password);
    if (!isMatch) return { error: "Mật khẩu hiện tại không đúng" };

    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        password: hashedPassword,
        requiresPasswordChange: false
      } as any
    });
    
    await auditService.logAction(
      session.user.id,
      "PASSWORD_CHANGED",
      "User",
      session.user.id,
      {}
    );

    return { success: true };
  } catch (error: any) {
    if (error.name === "ZodError") {
      return { error: error.errors[0].message };
    }
    return { error: error.message || "Đã xảy ra lỗi" };
  }
}

export async function submitMemberVerificationRequestAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  const notes = (formData.get("notes") as string) || undefined;
  await registry.membershipVerificationService.submitVerificationRequest(
    session.user.id,
    notes
  );
  revalidatePath("/account");
}
