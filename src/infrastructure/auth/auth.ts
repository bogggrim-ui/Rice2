import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/infrastructure/database/client";
import { cookies } from "next/headers";
import { authConfig } from "./auth.config";
import { Role } from "@prisma/client";

import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  debug: process.env.NODE_ENV === "development",
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? `__Secure-authjs.session-token` : `authjs.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    ...authConfig.providers,
    Credentials({
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) return null;

        const identifier = credentials.identifier as string;

        // Search by email OR phone
        let user;
        try {
          user = (await prisma.user.findFirst({
            where: {
              OR: [
                { email: identifier },
                { phone: identifier },
              ],
            },
          })) as any;
        } catch (dbError) {
          console.error("Database error during authorize:", dbError);
          throw new Error("Lỗi kết nối cơ sở dữ liệu");
        }

        if (!user || !user.password) {
          throw new Error("Không tìm thấy người dùng hoặc tài khoản chưa thiết lập mật khẩu");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Mật khẩu không chính xác");
        }

        if (user.status === "PENDING") {
          throw new Error("Tài khoản đang chờ duyệt. Vui lòng liên hệ Admin.");
        }

        if (user.status === "SUSPENDED" || user.status === "REJECTED") {
          throw new Error("Tài khoản đã bị khóa hoặc từ chối.");
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          kycStatus: user.kycStatus,
          requiresPasswordChange: user.requiresPasswordChange,
        };
      },
    }),
  ],
  // Removed adapter to use pure JWT sessions for stability on Netlify
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = (user as any).role;
        token.kycStatus = (user as any).kycStatus;
        token.requiresPasswordChange = (user as any).requiresPasswordChange;
        token.id = user.id;
      }

      // If the token says password change is required, re-verify with DB 
      // to avoid redirect loops after a successful update
      if (token.requiresPasswordChange && token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { requiresPasswordChange: true }
        });
        if (dbUser) {
          token.requiresPasswordChange = dbUser.requiresPasswordChange;
        }
      }

      return token;
    },
  },
});
