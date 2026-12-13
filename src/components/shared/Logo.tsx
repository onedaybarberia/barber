import { cn } from "@/lib/utils/cn";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: {
    mark: "h-9 gap-3",
    title: "text-lg tracking-[0.28em]",
    subtitle: "text-[0.58rem] tracking-[0.42em]",
  },
  md: {
    mark: "h-11 gap-3.5",
    title: "text-[1.38rem] tracking-[0.3em]",
    subtitle: "text-[0.65rem] tracking-[0.46em]",
  },
  lg: {
    mark: "h-14 gap-4",
    title: "text-[1.75rem] tracking-[0.32em]",
    subtitle: "text-[0.72rem] tracking-[0.52em]",
  },
} as const;

export function Logo({ size = "md", className }: LogoProps) {
  const styles = sizeMap[size];

  return (
    <span className={cn("inline-flex items-center", styles.mark, className)}>
      <span
        aria-hidden="true"
        className="h-full w-px rounded-full bg-gradient-to-b from-transparent via-[--brand] to-transparent"
      />
      <span className="flex flex-col justify-center leading-none">
        <span
          className={cn(
            "font-[family:var(--font-display)] uppercase text-[--text-primary]",
            styles.title
          )}
        >
          One Day
        </span>
        <span
          className={cn(
            "mt-1 font-semibold uppercase text-[--text-secondary]",
            styles.subtitle
          )}
        >
          Barbería
        </span>
      </span>
    </span>
  );
}
