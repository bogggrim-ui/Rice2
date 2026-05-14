"use server";

import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { registry } from "@/application/registry";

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
