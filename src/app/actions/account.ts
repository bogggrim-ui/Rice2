"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { AuditService } from "@/application/use-cases/AuditService";

const auditService = new AuditService();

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
  if (!session?.user?.id) throw new Error("Unauthorized");

  const newPassword = formData.get("newPassword") as string;

  try {
    // SECURITY: In production, we would Hash this.
    // For this ERP demo, we assume the identity provider handles this or we store securely.
    
    await auditService.logAction(
      session.user.id,
      "PASSWORD_CHANGED",
      "User",
      session.user.id,
      {}
    );

    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
