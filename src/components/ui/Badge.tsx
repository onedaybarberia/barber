import { cn } from "@/lib/utils/cn";

export interface BadgeProps {
  variant?: "default" | "success" | "error" | "warning" | "info" | "muted";
  size?: "sm" | "md";
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default:  "bg-[--surface-raised] text-[--text-secondary] border border-[--surface-border]",
  success:  "bg-[oklch(from_#4caf78_l_c_h_/_0.15)] text-[--success] border border-[oklch(from_#4caf78_l_c_h_/_0.30)]",
  error:    "bg-[oklch(from_#e05252_l_c_h_/_0.15)] text-[--error] border border-[oklch(from_#e05252_l_c_h_/_0.30)]",
  warning:  "bg-[oklch(from_#d08819_l_c_h_/_0.15)] text-[--warning] border border-[oklch(from_#d08819_l_c_h_/_0.30)]",
  info:     "bg-[oklch(from_#5c9ee8_l_c_h_/_0.15)] text-[--info] border border-[oklch(from_#5c9ee8_l_c_h_/_0.30)]",
  muted:    "bg-[--surface-inset] text-[--text-muted] border border-[--surface-border]",
};

const sizeClasses: Record<NonNullable<BadgeProps["size"]>, string> = {
  sm: "text-xs px-2 py-0.5 rounded-[--radius-sm]",
  md: "text-sm px-2.5 py-1 rounded-[--radius-sm]",
};

export function Badge({
  variant = "default",
  size = "sm",
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  );
}
