import type { Metadata } from "next";
export const runtime = "edge";

import { Suspense } from "react";
import { getMetadata } from "@/infrastructure/seo/config";
import { ReferralTracker } from "@/components/marketplace/ReferralTracker";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import "./globals.css";

export const metadata: Metadata = getMetadata();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased selection:bg-accent/30 selection:text-white">
        <Suspense fallback={null}>
          <ReferralTracker />
        </Suspense>
        
        <PublicNavbar />
        
        <main className="min-h-screen relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
