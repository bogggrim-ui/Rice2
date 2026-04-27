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
  debug: true,
  trustHost: true,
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
                { email: { equals: identifier, mode: 'insensitive' } },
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
  adapter: PrismaAdapter(prisma) as any,
  events: {
    async createUser({ user }) {
      // This event is mostly for OAuth. 
      // Since we use manual creation, this part can be simplified or removed.
      console.log(`[Auth] User ${user.email} created.`);
    }
  },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      return true;
    },
    async jwt({ token, user }) {
      // Extend the basic JWT logic with database lookups if needed
      if (user) {
        token.role = (user as any).role;
        token.kycStatus = (user as any).kycStatus;
        token.requiresPasswordChange = (user as any).requiresPasswordChange;
      } else if (token.sub) {
        // Optional: Periodic role sync from DB
        const dbUser = await prisma.user.findUnique({ 
          where: { id: token.sub }, 
          select: { role: true, requiresPasswordChange: true } 
        });
        token.role = dbUser?.role || token.role;
        token.requiresPasswordChange = dbUser?.requiresPasswordChange ?? token.requiresPasswordChange;
      }
      return token;
    },
  },
});
