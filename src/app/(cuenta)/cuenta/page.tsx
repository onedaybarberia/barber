import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mi cuenta",
  robots: { index: false, follow: false },
};

export default function AccountHomePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Mi cuenta
      </h1>
      {/* Phase 2: upcoming appointment card, quick actions, status alert */}
    </div>
  );
}
