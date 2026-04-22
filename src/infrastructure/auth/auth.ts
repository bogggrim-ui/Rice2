import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/infrastructure/database/client";
import { cookies } from "next/headers";
import authConfig from "./auth.config";
import { Role } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  debug: true,
  events: {
    async createUser({ user }) {
      try {
        const cookieStore = await cookies();
        const pendingRole = cookieStore.get("pending_role")?.value;
        
        if (pendingRole) {
          // Map UI role to Database Role
          let dbRole: Role = "CUSTOMER";
          if (pendingRole === "admin") dbRole = "ADMIN";
          else if (pendingRole === "agency") dbRole = "AGENCY";
          else if (pendingRole === "ctv") dbRole = "PARTNER";

          await prisma.user.update({
            where: { id: user.id },
            data: { role: dbRole }
          });
          
          console.log(`[Auth] User ${user.email} created with role ${dbRole}`);
          cookieStore.delete("pending_role");
        }
      } catch (error) {
        console.error("[Auth] Error in createUser event:", error);
      }
    }
  },
  callbacks: {
    async jwt({ token, user }) {
      try {
        if (user) {
          // Embed roles into JWT on first login
          const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { role: true, kycStatus: true },
          });
          token.role = dbUser?.role ?? "CUSTOMER";
          token.kycStatus = dbUser?.kycStatus ?? "NONE";
        }
      } catch (error) {
        console.error("[Auth] JWT callback error:", error);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        // @ts-expect-error - Custom role property
        session.user.role = token.role as string;
        // @ts-expect-error - Custom kycStatus property
        session.user.kycStatus = token.kycStatus as string;
      }
      return session;
    },
  },
});
