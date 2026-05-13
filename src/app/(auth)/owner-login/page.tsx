import { loginOwnerWithCredentials } from "@/app/actions/auth";
import { OwnerLoginForm } from "./OwnerLoginForm";

export default function OwnerLoginPage() {
  return <OwnerLoginForm loginAction={loginOwnerWithCredentials} />;
}
