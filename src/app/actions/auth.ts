"use server";

import { signIn } from "@/infrastructure/auth/auth";

export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/register/partner" });
}
