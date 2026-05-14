"use server";

import { signIn, auth } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { AuthError } from "next-auth";
import { changePasswordSchema, forceChangePasswordSchema, passwordSchema } from "@/domain/validation/password";
import { ZodError } from "zod";

/** Gợi ý ngắn khi Prisma/pg không kết nối được (không lộ secret). */
function dbConnectionHint(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const parts: string[] = [];

  if (
    /password authentication failed|28P01|SASL|Authentication failed against database|credentials.*not valid/i.test(
      msg,
    )
  ) {
    parts.push(
      "Sai mật khẩu hoặc user trong DATABASE_URL trên Vercel — mở Supabase → Settings → Database, reset/copy mật khẩu DB; pooler thường dùng user dạng postgres.<project_ref>. Ký tự đặc biệt trong mật khẩu phải URL-encode trong URI.",
    );
  }
  if (/P2022|does not exist in the current database|column.*does not exist/i.test(msg)) {
    parts.push(
      "Schema production lệch so với code: chạy `npx prisma migrate deploy` trên đúng database (xem docs/deploy-production.md hoặc GitHub Action migrate). Build Vercel chỉ `prisma generate` — không tự áp migration.",
    );
  }
  if (/timeout|ETIMEDOUT|ECONNREFUSED|ENOTFOUND|certificate|SSL|self-signed/i.test(msg)) {
    parts.push(
      "Host/port/firewall hoặc SSL: với Supabase thử thêm ?sslmode=require vào cuối DATABASE_URL; dùng pooler port 6543 cho app.",
    );
  }
  if (/P1001|P1017/i.test(msg)) {
    parts.push("Prisma không đến được server DB — kiểm tra project Supabase không bị pause và DATABASE_URL đúng môi trường (Production trên Vercel).");
  }

  if (parts.length === 0) {
    parts.push(
      "Đảm bảo Vercel đã Redeploy sau khi đổi env; biến áp dụng cho đúng môi trường (Production); không có khoảng trắng thừa khi dán URL.",
    );
  }

  return parts.join(" ");
}

/**
 * Đăng nhập cổng Owner — kiểm tra DB + role OWNER trước khi gọi signIn
 * để trả lời rõ (sai mật khẩu / không phải Owner / DB lỗi) thay vì chỉ «Thông tin đăng nhập không hợp lệ».
 */
export async function loginOwnerWithCredentials(formData: FormData) {
  const identifier = (formData.get("identifier") as string)?.trim();
  const password = formData.get("password") as string;

  if (!identifier || !password) {
    return { error: "Vui lòng nhập đủ email/SĐT và mật khẩu." };
  }

  let user;
  try {
    user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
    });
  } catch (e) {
    console.error("[loginOwnerWithCredentials] DB:", e);
    const hint = dbConnectionHint(e);
    const msg = e instanceof Error ? e.message : String(e);
    const schemaDrift = /P2022|does not exist in the current database|column.*does not exist/i.test(msg);
    const prefix = schemaDrift
      ? "Lỗi schema database (thiếu cột hoặc bảng so với bản deploy)."
      : "Không kết nối được cơ sở dữ liệu.";
    return {
      error: `${prefix} ${hint}`,
    };
  }

  if (!user || !user.password) {
    return {
      error:
        "Không tìm thấy tài khoản với email/SĐT này. Trên production cần chạy seed với BOOTSTRAP_OWNER=1 (xem .env.example).",
    };
  }

  if (user.role !== "OWNER") {
    return {
      error:
        "Tài khoản này không có quyền Owner. Admin/Đại lý/CTV vui lòng đăng nhập tại /login.",
    };
  }

  const passwordOk = await bcrypt.compare(password, user.password);
  if (!passwordOk) {
    return { error: "Mật khẩu không đúng." };
  }

  if (user.status === "PENDING") {
    return { error: "Tài khoản đang chờ duyệt." };
  }
  if (user.status === "SUSPENDED" || user.status === "REJECTED") {
    return { error: "Tài khoản đã bị khóa hoặc từ chối." };
  }

  try {
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    });

    if (result?.error) {
      switch (result.error) {
        case "CredentialsSignin":
          return {
            error:
              "Phiên đăng nhập không tạo được (Credentials). Kiểm tra AUTH_URL và AUTH_SECRET trên server.",
          };
        case "CallbackRouteError":
          return {
            error:
              "Lỗi cấu hình xác thực (Callback). Admin cần đặt AUTH_URL đúng domain công khai (vd: https://agrisystem.2cmarketing.vn), AUTH_SECRET, và DATABASE_URL.",
          };
        default:
          return { error: `Đăng nhập thất bại: ${result.error}` };
      }
    }

    return { success: true };
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      if (error.type === "CallbackRouteError") {
        return {
          error:
            "Lỗi cấu hình xác thực (Callback). Kiểm tra AUTH_URL, AUTH_SECRET trên host production.",
        };
      }
      return { error: error.message || "Đăng nhập thất bại." };
    }
    throw error;
  }
}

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

    try {
      const { registry } = await import("@/application/registry");
      await registry.auditService.logAction(
        session.user.id,
        "PASSWORD_CHANGED",
        "User",
        session.user.id,
        {}
      );
    } catch (logErr) {
      console.error("[changePassword] audit:", logErr);
    }

    return { success: true };
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return { error: error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
    }
    if (error instanceof Error) {
      return { error: error.message || "Đã xảy ra lỗi" };
    }
    return { error: "Đã xảy ra lỗi" };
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
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return { error: error.issues[0]?.message ?? "Dữ liệu không hợp lệ" };
    }
    if (error instanceof Error) {
      return { error: error.message || "Đã xảy ra lỗi" };
    }
    return { error: "Đã xảy ra lỗi" };
  }
}
