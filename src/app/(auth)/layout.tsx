import { Logo } from "@/components/shared/Logo";
import { ROUTES } from "@/constants/routes";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[--surface-base] px-4 py-12">
      <a href={ROUTES.HOME} className="mb-10">
        <Logo size="md" />
      </a>
      <div className="w-full max-w-md surface-raised p-8">
        {children}
      </div>
    </div>
  );
}
