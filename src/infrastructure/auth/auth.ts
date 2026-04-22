import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/infrastructure/database/client";
import authConfig from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  debug: true,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Embed roles into JWT on first login
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { role: true, kycStatus: true },
        });
        token.role = dbUser?.role ?? "CUSTOMER";
        token.kycStatus = dbUser?.kycStatus ?? "NONE";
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
