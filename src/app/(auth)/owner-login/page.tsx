import { loginOwnerWithCredentials } from "@/app/actions/auth";
import { OwnerLoginForm } from "./OwnerLoginForm";

/** Tránh HTML/JS cache cũ không khớp id Server Action → UnrecognizedActionError trên production. */
export const dynamic = "force-dynamic";

export default function OwnerLoginPage() {
  return <OwnerLoginForm loginAction={loginOwnerWithCredentials} />;
}
