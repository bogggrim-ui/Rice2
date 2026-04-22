import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  const role = session.user?.role;

  if (role === "ADMIN") redirect("/admin/dashboard");
  if (role === "AGENCY") redirect("/agency/dashboard");
  if (role === "PARTNER") redirect("/partner/dashboard");
  
  redirect("/products");
}
