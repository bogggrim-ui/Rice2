import { redirect } from "next/navigation";

/** URL cũ `/network` — chuyển sang menu CTV `/partner/network`. */
export default function LegacyNetworkRedirectPage() {
  redirect("/partner/network");
}
