"use server";

import { prisma } from "@/infrastructure/database/client";
import { auth } from "@/infrastructure/auth/auth";
import { revalidatePath } from "next/cache";

export async function getGlobalSettings() {
  const settings = await (prisma as any).globalSetting.findMany();
  // Transform into a key-value object
  return settings.reduce((acc: Record<string, any>, curr: any) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, any>);
}

export async function updateGlobalSetting(key: string, value: any) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return { error: "Bạn không có quyền thực hiện hành động này" };

  try {
    await (prisma as any).globalSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });

    // Also create an audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE_SETTING",
        entityType: "GLOBAL_SETTING",
        entityId: key,
        metadata: { newValue: value }
      }
    });

    revalidatePath("/admin/settings");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Đã xảy ra lỗi khi lưu cài đặt" };
  }
}

export async function getRecentSettingAudits() {
  return await prisma.auditLog.findMany({
    where: { entityType: "GLOBAL_SETTING" },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });
}
