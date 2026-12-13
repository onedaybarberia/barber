import { cn } from "@/lib/utils/cn";

interface SectionTitleProps {
  label?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionTitle({
  label,
  title,
  subtitle,
  align = "left",
  className,
}: SectionTitleProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "mb-12 flex flex-col gap-4",
        centered && "items-center text-center",
        className
      )}
    >
      {label ? <span className="eyebrow">{label}</span> : null}
      <h2 className="max-w-3xl text-4xl text-[--text-primary] md:text-5xl">
        {title}
      </h2>
      <div className={cn("gold-divider", centered && "mx-auto")} />
      {subtitle ? (
        <p className="lead max-w-2xl text-[--text-secondary]">{subtitle}</p>
      ) : null}
    </div>
  );
}
