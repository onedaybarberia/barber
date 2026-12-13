import { cn } from "@/lib/utils/cn";

export interface CardProps {
  variant?: "raised" | "inset" | "flat";
  accent?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export function Card({
  variant = "raised",
  accent = false,
  className,
  children,
  onClick,
}: CardProps) {
  const base =
    "rounded-[--radius-lg] border border-[--surface-border] transition-colors duration-150";

  const variantClasses = {
    raised: "bg-[--surface-raised]",
    inset: "bg-[--surface-inset]",
    flat: "bg-transparent",
  };

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      className={cn(
        base,
        variantClasses[variant],
        accent && "border-l-[3px] border-l-[--brand]",
        onClick && "cursor-pointer hover:bg-[--surface-hover] text-left w-full",
        className
      )}
      {...(onClick ? { onClick } : {})}
    >
      {children}
    </Tag>
  );
}

export function CardBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("p-5", className)}>{children}</div>;
}
