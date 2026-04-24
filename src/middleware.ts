import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from "./infrastructure/auth/auth.config";

export async function middleware(request: NextRequest) {
  const session = await auth();
  const path = request.nextUrl.pathname;

  // 1. Path-based Rate Limiting (Shell for Upstash/Local cache)
  if (path.startsWith('/admin/payouts')) {
    // In production, integrate Upstash Ratelimit here
  }

  // 2. Role-based Redirects
  
  // Protect Owner Routes
  if (path.startsWith('/owner')) {
    if (session?.user?.role !== 'OWNER') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Protect Admin Routes
  if (path.startsWith('/admin')) {
    // We allow OWNER to access /admin if needed, but per requirements OWNER "doesn't need remaining functions"
    // So let's restrict /admin strictly to ADMIN role.
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/owner/:path*', '/api/payouts/:path*'],
};
