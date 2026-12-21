import type { DefaultSession } from "next-auth";
import type { CurrencyCode, UserRole } from "@/types";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      walletBalance: number;
      currency: CurrencyCode;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    walletBalance?: number;
    currency?: CurrencyCode;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    walletBalance?: number;
    currency?: CurrencyCode;
  }
}
