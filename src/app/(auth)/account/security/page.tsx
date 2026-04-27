import { SecurityClient } from "@/components/account/SecurityClient";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

export default async function SecurityPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <SecurityClient />
    </div>
  );
}
