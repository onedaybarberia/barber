import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-16 px-6",
        className
      )}
    >
      {icon && (
        <span className="text-[--text-muted] text-5xl mb-4" aria-hidden="true">
          {icon}
        </span>
      )}
      <h3 className="text-lg font-semibold text-[--text-primary] mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-[--text-secondary] text-sm max-w-sm mb-6">
          {description}
        </p>
      )}
      {action && (
        action.href ? (
          <a href={action.href}>
            <Button variant="primary" size="md">{action.label}</Button>
          </a>
        ) : (
          <Button variant="primary" size="md" onClick={action.onClick}>
            {action.label}
          </Button>
        )
      )}
    </div>
  );
}
