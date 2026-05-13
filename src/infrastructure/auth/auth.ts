import NextAuth from "next-auth";
import { prisma } from "@/infrastructure/database/client";
import { authConfig } from "./auth.config";

import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  debug:
    process.env.NODE_ENV === "development" || process.env.AUTH_DEBUG === "1",
  trustHost: true,
  secret: process.env.AUTH_SECRET,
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
          return null;
        }

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        if (user.status === "PENDING") {
          return null;
        }

        if (user.status === "SUSPENDED" || user.status === "REJECTED") {
          return null;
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
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { requiresPasswordChange: true }
          });
          if (dbUser) {
            token.requiresPasswordChange = dbUser.requiresPasswordChange;
          }
        } catch (e) {
          console.error("[auth jwt] requiresPasswordChange refresh failed (DB):", e);
        }
      }

      return token;
    },
  },
});
