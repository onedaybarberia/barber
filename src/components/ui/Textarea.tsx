"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-sm font-medium text-[--text-primary]"
          >
            {label}
            {props.required && (
              <span className="text-[--error] ml-1" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
          aria-invalid={error ? "true" : undefined}
          className={cn(
            "w-full min-h-[100px] bg-[--surface-inset] border border-[--surface-border]",
            "rounded-[--radius-md] px-3 py-2.5",
            "text-[--text-primary] placeholder:text-[--text-muted] text-sm",
            "transition-colors duration-150 resize-y",
            "focus:outline-none focus:border-[--brand] focus:ring-1 focus:ring-[--brand]",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error && "border-[--error] focus:border-[--error] focus:ring-[--error]",
            className
          )}
          {...props}
        />

        {error && (
          <p id={`${textareaId}-error`} className="text-xs text-[--error]" role="alert">{error}</p>
        )}
        {hint && !error && (
          <p id={`${textareaId}-hint`} className="text-xs text-[--text-muted]">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
