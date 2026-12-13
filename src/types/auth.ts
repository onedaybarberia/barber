import type { UserRole, UserStatus } from "@/constants/business";

/** Extends the Auth.js Session user type */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  image?: string | null;
}

declare module "next-auth" {
  interface Session {
    user: SessionUser;
  }
  interface User {
    role: UserRole;
    status: UserStatus;
  }
  interface JWT {
    role: UserRole;
    status: UserStatus;
  }
}
