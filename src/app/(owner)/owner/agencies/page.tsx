import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/infrastructure/database/client";
import OwnerAgenciesList from "./OwnerAgenciesList";

export default async function OwnerAgenciesPage() {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    redirect("/owner-login");
  }

  const agencies = await prisma.user.findMany({
    where: { role: "AGENCY" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      kycStatus: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return <OwnerAgenciesList agencies={agencies} />;
}
