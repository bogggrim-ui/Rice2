import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';
import { auth } from "./infrastructure/auth/auth";

export async function middleware(request: NextRequest) {
  const session = await auth();

  // 1. Path-based Rate Limiting (Shell for Upstash/Local cache)
  if (request.nextUrl.pathname.startsWith('/admin/payouts')) {
    // In production, integrate Upstash Ratelimit here
    // Example: const { success } = await ratelimit.limit(request.ip);
    // if (!success) return new NextResponse("Too many requests", { status: 429 });
  }

  // 2. Role-based Redirects
  if (request.nextUrl.pathname.startsWith('/admin') && session?.user?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/payouts/:path*'],
};
