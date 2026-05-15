import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import NextAuth from "next-auth";
import authConfig from "./infrastructure/auth/auth.config";

const { auth } = NextAuth(authConfig);

/** Paths where logged-in users may go without completing a forced password change first. */
function bypassesForcedPasswordChange(path: string): boolean {
  if (path === "/change-password") return true;
  if (path.startsWith("/forgot-password")) return true;
  if (path.startsWith("/reset-password")) return true;
  if (path === "/logout" || path.startsWith("/logout/")) return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const session = await auth();
  const path = request.nextUrl.pathname;

  if (path.startsWith("/admin/payouts")) {
    // Shell for Upstash ratelimit in production
  }

  const requiresChange = Boolean((session?.user as { requiresPasswordChange?: boolean })?.requiresPasswordChange);
  if (session && requiresChange && !bypassesForcedPasswordChange(path)) {
    return NextResponse.redirect(new URL("/change-password", request.url));
  }

  /** `/owner-login` must not match — `startsWith("/owner")` would loop redirect to itself. */
  if (path === "/owner" || path.startsWith("/owner/")) {
    if (session?.user?.role !== "OWNER") {
      return NextResponse.redirect(new URL("/owner-login", request.url));
    }
  }

  if (path.startsWith("/admin")) {
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

/**
 * Run auth for all non-API, non-static routes so `requiresPasswordChange` applies app-wide.
 * Excludes `api/*` (Server Actions are not under /api), `_next/*`, and favicon.
 */
export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico).*)"],
};
