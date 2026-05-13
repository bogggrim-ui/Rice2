"use server";

import { signIn, auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { AuthError } from "next-auth";
import { changePasswordSchema, forceChangePasswordSchema, passwordSchema } from "@/domain/validation/password";

export async function loginWithCredentials(formData: FormData) {
  const identifier = formData.get("identifier") as string;
  const password = formData.get("password") as string;

  try {
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });

    if (result?.error) {
       switch (result.error) {
         case "CredentialsSignin":
           return { error: "Thông tin đăng nhập không hợp lệ" };
         case "CallbackRouteError":
           return {
             error:
               "Lỗi cấu hình xác thực (Callback). Admin cần đặt AUTH_URL đúng domain công khai (vd: https://agrisystem.2cmarketing.vn), AUTH_SECRET, và đảm bảo DATABASE_URL kết nối được.",
           };
         default:
           return { error: `Đã xảy ra lỗi: ${result.error}` };
       }
    }
    
    return { success: true };
  } catch (error: any) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Thông tin đăng nhập không hợp lệ" };
        case "CallbackRouteError":
          return {
            error:
              "Lỗi cấu hình xác thực (Callback). Admin cần đặt AUTH_URL đúng domain công khai (vd: https://agrisystem.2cmarketing.vn), AUTH_SECRET, và đảm bảo DATABASE_URL kết nối được.",
          };
        default:
          return { error: "Đã xảy ra lỗi không xác định khi đăng nhập" };
      }
    }
    throw error; // Re-throw to allow redirection
  }
}

export async function registerWithCredentials(data: {
  email: string;
  password: string;
  name: string;
  role: string;
  adminReferral?: string;
}) {
  const { email, password, name, role, adminReferral } = data;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return { error: "Email đã được sử dụng" };

    // Validate password complexity
    passwordSchema.parse(password);

    const hashedPassword = await bcrypt.hash(password, 10);
    
    let dbRole: Role = "CUSTOMER";
    if (role === "admin") dbRole = "ADMIN";
    else if (role === "agency") dbRole = "AGENCY";
    else if (role === "ctv") dbRole = "PARTNER";

    // Only Customer is APPROVED by default. Agency and Partner start as PENDING.
    const status = (dbRole === "AGENCY" || dbRole === "PARTNER") ? "PENDING" : "APPROVED";

    let managedById = null;
    if (adminReferral) {
      const admin = await prisma.user.findUnique({ where: { referralCode: adminReferral } });
      if (admin && admin.role === "ADMIN") {
        managedById = admin.id;
      }
    }

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: dbRole,
        status: status,
        managedById: managedById,
        requiresPasswordChange: false,
      } as any
    });

    return { success: true, status };
  } catch (error: any) {
    return { error: error.message || "Đã xảy ra lỗi khi đăng ký" };
  }
}

export async function changePassword(data: any) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Bạn chưa đăng nhập" };

  try {
    const validatedData = changePasswordSchema.parse(data);

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user || !user.password) return { error: "Không tìm thấy người dùng" };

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

    return { success: true };
  } catch (error: any) {
    if (error.name === "ZodError") {
      return { error: error.errors[0].message };
    }
    return { error: error.message || "Đã xảy ra lỗi" };
  }
}

export async function forceChangePassword(data: any) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Bạn chưa đăng nhập" };

  try {
    const validatedData = forceChangePasswordSchema.parse(data);

    const hashedPassword = await bcrypt.hash(validatedData.newPassword, 10);

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        password: hashedPassword,
        requiresPasswordChange: false
      } as any
    });

    return { success: true, message: "Đổi mật khẩu thành công. Đang quay lại trang đăng nhập..." };
  } catch (error: any) {
    if (error.name === "ZodError") {
      return { error: error.errors[0].message };
    }
    return { error: error.message || "Đã xảy ra lỗi" };
  }
}
