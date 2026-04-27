import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: [],
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.kycStatus = (user as any).kycStatus;
        token.requiresPasswordChange = (user as any).requiresPasswordChange;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        // @ts-ignore
        session.user.role = token.role as string;
        // @ts-ignore
        session.user.kycStatus = token.kycStatus as string;
        // @ts-ignore
        session.user.requiresPasswordChange = token.requiresPasswordChange as boolean;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
