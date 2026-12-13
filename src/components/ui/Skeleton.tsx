import { cn } from "@/lib/utils/cn";

interface SkeletonProps {
  className?: string;
  rounded?: boolean;
}

export function Skeleton({ className, rounded = false }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-[--surface-border] animate-pulse",
        rounded ? "rounded-full" : "rounded-[--radius-md]",
        className
      )}
    />
  );
}
