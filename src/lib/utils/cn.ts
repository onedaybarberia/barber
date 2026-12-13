import { clsx, type ClassValue } from "clsx";

/**
 * Merges Tailwind classes safely. Use everywhere instead of string concatenation.
 * Example: cn("px-4", condition && "bg-brand", className)
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
