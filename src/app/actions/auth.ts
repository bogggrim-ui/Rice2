"use server";

import { signIn } from "@/infrastructure/auth/auth";
import { cookies } from "next/headers";

export async function loginWithGoogle(role: string, redirectTo: string = "/") {
  const cookieStore = await cookies();
  
  // Store the selected role in a cookie for the OAuth callback to read
  cookieStore.set("pending_role", role, { 
    maxAge: 60 * 10, // 10 minutes
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });

  await signIn("google", { redirectTo });
}
