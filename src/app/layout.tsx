import type { Metadata } from "next";


import { Suspense } from "react";
import { getMetadata } from "@/infrastructure/seo/config";
import { ReferralTracker } from "@/components/marketplace/ReferralTracker";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import "./globals.css";

import { NextAuthProvider } from "@/components/providers/NextAuthProvider";

export const metadata: Metadata = getMetadata();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased selection:bg-accent/30 selection:text-white">
        <NextAuthProvider>
          <Suspense fallback={null}>
            <ReferralTracker />
          </Suspense>
          
          <PublicNavbar />
          
          <main className="min-h-screen relative z-10">
            {children}
          </main>
        </NextAuthProvider>
      </body>
    </html>
  );
}
