import { AccountClient } from "@/components/admin/AccountClient";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

export default async function AdminAccountPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  return <AccountClient />;
}
