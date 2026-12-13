import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mi perfil",
  robots: { index: false, follow: false },
};

export default function PerfilPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Mi perfil
      </h1>
      {/* Phase 2: ProfileForm — name, phone, email, password change */}
    </div>
  );
}
