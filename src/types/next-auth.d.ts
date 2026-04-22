import { Role, KycStatus } from "@prisma/client";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      kycStatus: KycStatus;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    kycStatus: KycStatus;
  }
}

declare module "@auth/core/adapters" {
  interface AdapterUser {
    role: Role;
    kycStatus: KycStatus;
  }
}


declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    kycStatus: KycStatus;
  }
}
