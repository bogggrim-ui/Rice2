"use server";

import bcrypt from "bcryptjs";
import { auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { revalidatePath } from "next/cache";
import { passwordSchema } from "@/domain/validation/password";

export async function resetAgencyPartnerPasswordAction(
  userId: string,
  formData: FormData
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  const caller = session?.user?.role;
  const callerId = session?.user?.id;

  if (!callerId || (caller !== "ADMIN" && caller !== "OWNER")) {
    return { error: "Không có quyền thực hiện hành động này." };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      managedById: true,
      uplineId: true,
    },
  });

  if (!target || (target.role !== "AGENCY" && target.role !== "PARTNER")) {
    return { error: "Chỉ có thể cấp lại mật khẩu cho đại lý hoặc CTV." };
  }

  if (caller === "ADMIN") {
    if (target.role === "AGENCY") {
      if (target.managedById !== callerId) {
        return { error: "Bạn chỉ có thể cấp lại mật khẩu cho đại lý do mình quản lý." };
      }
    } else {
      const allowed = await prisma.user.findFirst({
        where: {
          id: userId,
          role: "PARTNER",
          OR: [
            { managedById: callerId },
            {
              upline: {
                is: { role: "AGENCY", managedById: callerId },
              },
            },
          ],
        },
        select: { id: true },
      });
      if (!allowed) {
        return { error: "Bạn không có quyền cấp lại mật khẩu cho CTV này." };
      }
    }
  }

  const newPassword = ((formData.get("newPassword") as string) ?? "").trim();
  if (!newPassword) {
    return { error: "Vui lòng nhập mật khẩu mới." };
  }

  try {
    passwordSchema.parse(newPassword);
  } catch {
    return {
      error:
        "Mật khẩu không hợp lệ. Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      requiresPasswordChange: true,
    } as any,
  });

  revalidatePath("/admin/agencies");
  revalidatePath("/owner/agencies");
  return { success: true };
}
