import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import type { UserRole } from "@/constants/business";

/**
 * Require an authenticated session. Redirects to login if not authenticated.
 * Use at the top of server components / server actions.
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    redirect(ROUTES.AUTH.LOGIN);
  }
  return session;
}

/**
 * Require a specific role. Redirects to home if role does not match.
 */
export async function requireRole(role: UserRole) {
  const session = await requireAuth();
  if (session.user.role !== role) {
    redirect(ROUTES.HOME);
  }
  return session;
}

/**
 * Require admin role. The most common guard for admin server components.
 */
export async function requireAdmin() {
  return requireRole("admin");
}
