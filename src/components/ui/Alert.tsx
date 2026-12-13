import { cn } from "@/lib/utils/cn";
import {
  RiInformationLine,
  RiCheckboxCircleLine,
  RiErrorWarningLine,
  RiAlertLine,
} from "react-icons/ri";

export interface AlertProps {
  variant?: "info" | "success" | "error" | "warning";
  title?: string;
  children: React.ReactNode;
  className?: string;
  onDismiss?: () => void;
}

const styles = {
  info:    { border: "border-[--info]",    bg: "bg-[oklch(from_#5c9ee8_l_c_h_/_0.08)]",    text: "text-[--info]",    Icon: RiInformationLine },
  success: { border: "border-[--success]", bg: "bg-[oklch(from_#4caf78_l_c_h_/_0.08)]",   text: "text-[--success]", Icon: RiCheckboxCircleLine },
  error:   { border: "border-[--error]",   bg: "bg-[oklch(from_#e05252_l_c_h_/_0.08)]",   text: "text-[--error]",   Icon: RiErrorWarningLine },
  warning: { border: "border-[--warning]", bg: "bg-[oklch(from_#d08819_l_c_h_/_0.08)]",   text: "text-[--warning]", Icon: RiAlertLine },
};

export function Alert({ variant = "info", title, children, className, onDismiss }: AlertProps) {
  const { border, bg, text, Icon } = styles[variant];

  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 p-4 rounded-[--radius-md] border",
        border, bg, className
      )}
    >
      <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", text)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {title && (
          <p className={cn("font-semibold text-sm mb-1", text)}>{title}</p>
        )}
        <div className="text-sm text-[--text-secondary]">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Cerrar"
          className="text-[--text-muted] hover:text-[--text-secondary] transition-colors shrink-0"
        >
          ✕
        </button>
      )}
    </div>
  );
}
