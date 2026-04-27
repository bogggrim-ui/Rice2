import { AccountClient } from "@/components/admin/AccountClient";
import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";

export default async function PartnerAccountPage() {
  const session = await auth();
  if (session?.user?.role !== "PARTNER") redirect("/login");

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <AccountClient />
    </div>
  );
}
