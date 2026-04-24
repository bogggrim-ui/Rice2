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
  providers: [
    ...authConfig.providers,
    Credentials({
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = (await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })) as any;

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
        };
      },
    }),
  ],
  adapter: PrismaAdapter(prisma) as any,
  events: {
    async createUser({ user }) {
      try {
        const cookieStore = await cookies();
        const pendingRole = cookieStore.get("pending_role")?.value;
        const adminReferral = cookieStore.get("admin_referral")?.value;
        
        if (pendingRole) {
          // Map UI role to Database Role
          let dbRole: Role = "CUSTOMER";
          if (pendingRole === "admin") dbRole = "ADMIN";
          else if (pendingRole === "agency") dbRole = "AGENCY";
          else if (pendingRole === "ctv") dbRole = "PARTNER";

          // Only Customer is APPROVED by default. Agency and Partner start as PENDING.
          const status = (dbRole === "AGENCY" || dbRole === "PARTNER") ? "PENDING" : "APPROVED";

          // If they used an admin referral code, we might want to link them
          let managedById = null;
          if (adminReferral) {
             const admin = await prisma.user.findUnique({ where: { referralCode: adminReferral } });
             if (admin && admin.role === "ADMIN") {
               managedById = admin.id;
             }
          }

          await prisma.user.update({
            where: { id: user.id },
            data: { 
              role: dbRole,
              status: status,
              managedById: managedById
            } as any
          });
          
          console.log(`[Auth] User ${user.email} created with role ${dbRole}, status ${status}`);
          cookieStore.delete("pending_role");
          cookieStore.delete("admin_referral");
        }
      } catch (error) {
        console.error("[Auth] Error in createUser event:", error);
      }
    }
  },
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        // For existing users logging in via Google
        const dbUser = (await prisma.user.findUnique({
          where: { email: user.email as string },
          select: { status: true, role: true } as any
        })) as any;
        
        if (dbUser && dbUser.status === "PENDING") {
          return false; // Prevents sign in
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      // Extend the basic JWT logic with database lookups if needed
      if (user) {
        token.role = (user as any).role;
        token.kycStatus = (user as any).kycStatus;
      } else if (token.sub) {
        // Optional: Periodic role sync from DB
        // const dbUser = await prisma.user.findUnique({ where: { id: token.sub }, select: { role: true } });
        // token.role = dbUser?.role || token.role;
      }
      return token;
    },
  },
});
