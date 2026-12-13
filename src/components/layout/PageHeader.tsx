import { cn } from "@/lib/utils/cn";
import { RiArrowLeftLine } from "react-icons/ri";

interface PageHeaderProps {
  title: string;
  description?: string;
  backHref?: string;
  action?: {
    label: string;
    href: string;
  };
  className?: string;
}

export function PageHeader({
  title,
  description,
  backHref,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-8", className)}>
      <div className="flex items-start gap-3 min-w-0">
        {backHref && (
          <a
            href={backHref}
            aria-label="Regresar"
            className="mt-1 p-1.5 rounded-[--radius-sm] text-[--text-muted] hover:text-[--text-primary] hover:bg-[--surface-hover] transition-colors shrink-0"
          >
            <RiArrowLeftLine className="w-4 h-4" />
          </a>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-[--text-primary] truncate">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[--text-secondary] mt-1">{description}</p>
          )}
        </div>
      </div>

      {action && (
        <a
          href={action.href}
          className="shrink-0 inline-flex items-center justify-center h-9 px-4 rounded-[--radius-md] bg-[--brand] text-[--text-inverse] text-sm font-semibold hover:bg-[--brand-hover] transition-colors"
        >
          {action.label}
        </a>
      )}
    </div>
  );
}
