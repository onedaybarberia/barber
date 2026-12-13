import Link from "next/link";
import { RiArrowRightUpLine, RiInboxArchiveLine } from "react-icons/ri";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}

export function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="panel flex flex-col items-start gap-4 p-6 md:p-8">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[--brand]/20 bg-[--brand-soft] text-[--brand]">
        <RiInboxArchiveLine className="h-5 w-5" aria-hidden="true" />
      </span>

      <div className="space-y-2">
        <h3 className="text-2xl text-[--text-primary]">{title}</h3>
        <p className="max-w-2xl text-sm leading-7 text-[--text-secondary] md:text-base">
          {description}
        </p>
      </div>

      {action ? (
        <Link
          href={action.href}
          className="inline-flex items-center gap-2 rounded-[--radius-pill] border border-white/10 px-4 py-2 text-sm font-semibold text-[--text-primary] transition-colors hover:border-[--brand]/35 hover:bg-white/[0.03]"
        >
          {action.label}
          <RiArrowRightUpLine className="h-4 w-4 text-[--brand]" />
        </Link>
      ) : null}
    </div>
  );
}
