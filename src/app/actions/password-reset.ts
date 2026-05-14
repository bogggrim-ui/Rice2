"use server";

import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/infrastructure/database/client";
import { registry } from "@/application/registry";
import { forceChangePasswordSchema } from "@/domain/validation/password";
import { ZodError } from "zod";

const RESET_PREFIX = "pwreset:";
const TOKEN_TTL_MS = 60 * 60 * 1000;

function resetIdentifier(emailLower: string) {
  return `${RESET_PREFIX}${emailLower}`;
}

/**
 * Always returns the same user-facing message (anti user-enumeration).
 */
export async function requestPasswordResetAction(formData: FormData): Promise<{ ok: true; message: string }> {
  const raw = ((formData.get("identifier") as string) ?? "").trim();
  const generic =
    "Nếu tài khoản tồn tại và có mật khẩu đăng nhập, chúng tôi đã gửi hướng dẫn tới email đã đăng ký.";

  if (!raw) {
    return { ok: true, message: generic };
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: { equals: raw, mode: "insensitive" } },
        { phone: raw },
      ],
    },
    select: { id: true, email: true, password: true },
  });

  if (!user?.email || !user.password) {
    return { ok: true, message: generic };
  }

  const emailLower = user.email.trim().toLowerCase();
  const identifier = resetIdentifier(emailLower);

  await prisma.verificationToken.deleteMany({ where: { identifier } });

  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + TOKEN_TTL_MS);

  await prisma.verificationToken.create({
    data: { identifier, token, expires },
  });

  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");
  if (!base) {
    console.error("[requestPasswordResetAction] NEXT_PUBLIC_BASE_URL is not set");
    return { ok: true, message: generic };
  }

  const resetUrl = `${base}/reset-password?token=${encodeURIComponent(token)}`;
  await registry.emailService.sendPasswordResetLink(user.email, resetUrl);

  return { ok: true, message: generic };
}

export async function resetPasswordWithTokenAction(formData: FormData): Promise<{ success: true } | { error: string }> {
  const token = ((formData.get("token") as string) ?? "").trim();
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!token) {
    return { error: "Thiếu mã xác thực. Vui lòng dùng liên kết trong email." };
  }

  let validated: { newPassword: string; confirmPassword: string };
  try {
    validated = forceChangePasswordSchema.parse({ newPassword, confirmPassword });
  } catch (e: unknown) {
    if (e instanceof ZodError) {
      return { error: e.issues[0]?.message ?? "Mật khẩu không hợp lệ." };
    }
    return { error: "Mật khẩu không hợp lệ." };
  }

  const row = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!row || !row.identifier.startsWith(RESET_PREFIX)) {
    return { error: "Liên kết không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu gửi lại email." };
  }

  if (row.expires.getTime() < Date.now()) {
    await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
    return { error: "Liên kết đã hết hạn. Vui lòng yêu cầu đặt lại mật khẩu lần nữa." };
  }

  const emailLower = row.identifier.slice(RESET_PREFIX.length);
  const user = await prisma.user.findFirst({
    where: { email: { equals: emailLower, mode: "insensitive" } },
    select: { id: true },
  });

  if (!user) {
    await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
    return { error: "Không tìm thấy tài khoản. Vui lòng yêu cầu liên kết mới." };
  }

  const hashedPassword = await bcrypt.hash(validated.newPassword, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        requiresPasswordChange: false,
      } as any,
    }),
    prisma.verificationToken.delete({ where: { token } }),
  ]);

  return { success: true };
}
