import { redirect } from "next/navigation";

export default function OwnerPage() {
  redirect("/owner/analytics");
}

export const runtime = 'edge';
