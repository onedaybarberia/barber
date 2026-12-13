import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-6 text-center text-[--text-primary]">
        Nueva contraseña
      </h2>
      {/* Phase 2: ResetPasswordForm — reads token from searchParams */}
    </>
  );
}
