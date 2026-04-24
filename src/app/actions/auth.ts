"use server";

import { signIn } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/client";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { AuthError } from "next-auth";

export async function loginWithGoogle(role: string, adminReferral?: string, redirectTo: string = "/") {
  const cookieStore = await cookies();
  
  // Store the selected role in a cookie for the OAuth callback to read
  cookieStore.set("pending_role", role, { 
    maxAge: 60 * 10, // 10 minutes
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });

  if (adminReferral) {
    cookieStore.set("admin_referral", adminReferral, {
      maxAge: 60 * 10,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
  }

  await signIn("google", { redirectTo });
}

export async function loginWithCredentials(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/",
    });
  } catch (error: any) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Thông tin đăng nhập không hợp lệ" };
        default:
          return { error: error.message || "Đã xảy ra lỗi khi đăng nhập" };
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
      } as any
    });

    return { success: true, status };
  } catch (error: any) {
    return { error: error.message || "Đã xảy ra lỗi khi đăng ký" };
  }
}
