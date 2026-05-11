import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import NextAuth from "next-auth";
import authConfig from "./infrastructure/auth/auth.config";
const { auth } = NextAuth(authConfig);

export async function middleware(request: NextRequest) {
  const session = await auth();
  const path = request.nextUrl.pathname;

  // 1. Path-based Rate Limiting (Shell for Upstash/Local cache)
  if (path.startsWith('/admin/payouts')) {
    // In production, integrate Upstash Ratelimit here
  }

  // 2. Force Password Change
  const requiresChange = (session?.user as any)?.requiresPasswordChange;
  if (session && requiresChange && path !== '/change-password' && !path.startsWith('/api')) {
    return NextResponse.redirect(new URL('/change-password', request.url));
  }

  // 3. Role-based Redirects
  
  // Protect Owner Routes (session must be readable with same cookie config as auth.config)
  if (path.startsWith('/owner')) {
    if (session?.user?.role !== 'OWNER') {
      return NextResponse.redirect(new URL('/owner-login', request.url));
    }
  }

  // Protect Admin Routes
  if (path.startsWith('/admin')) {
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/owner/:path*', '/agency/:path*', '/partner/:path*', '/api/payouts/:path*'],
};
