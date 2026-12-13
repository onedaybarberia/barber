import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db, users } from "@/lib/db";
import { and, eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { LoginSchema } from "@/lib/validations/user";
import type { UserRole, UserStatus } from "@/constants/business";
import { requestAddress, takeRateLimit } from "@/lib/request-security";
import { authSecret } from "@/lib/server-env";
import { authRedirect } from "@/lib/origin";

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  trustHost: true,
  ...(process.env.AUTH_SECRET ? { secret: authSecret() } : {}),
  logger: {
    error(error) {
      const type = "type" in error && typeof error.type === "string" ? error.type : error.name;
      if (type !== "CredentialsSignin") console.error("No se pudo procesar una sesión administrativa.", { type });
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email:    { label: "Correo",      type: "email" },
        password: { label: "Contraseña",  type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const address = requestAddress(request.headers);
        try {
          if (!await takeRateLimit("login", address, 10, 15)) return null;
          if (!await takeRateLimit("login", `email:${email.toLowerCase()}`, 20, 15)) return null;
        } catch {
          return null;
        }
        const [user] = await db.select().from(users).where(and(sql`lower(${users.email}) = ${email.toLowerCase()}`, eq(users.role, "admin"))).limit(1);
        if (bcrypt.truncates(password)) return null;
        const fallback = "$2b$12$C6UzMDM.H6dfI/f/IKcEe.Fn9OL2O3ntIBOym8hmC7owRRrkJ/Fk6";
        const valid = await bcrypt.compare(password, user?.passwordHash ?? fallback);
        if (!valid || !user?.passwordHash || user.status !== "active" || user.isLocked) return null;

        return {
          id:     user.id,
          name:   user.fullName,
          email:  user.email,
          role:   user.role as UserRole,
          status: user.status as UserStatus,
        };
      },
    }),
  ],

  callbacks: {
    redirect: ({ url, baseUrl }) => authRedirect(url, baseUrl),
    async jwt({ token, user }) {
      if (user) {
        token.role   = (user as { role: UserRole }).role;
        token.status = (user as { status: UserStatus }).status;
      } else if (token.sub) {
        try {
          const [current] = await db.select({ role: users.role, status: users.status, locked: users.isLocked }).from(users).where(eq(users.id, token.sub)).limit(1);
          if (!current || current.role !== "admin" || current.status !== "active" || current.locked) return null;
        } catch {
          return null;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id     = token.sub ?? "";
        session.user.role   = token.role as UserRole;
        session.user.status = token.status as UserStatus;
      }
      return session;
    },
  },

  pages: {
    signIn:  "/auth/iniciar-sesion",
    error:   "/auth/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
}));
