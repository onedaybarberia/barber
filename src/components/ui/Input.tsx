"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, startIcon, endIcon, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[--text-primary]"
          >
            {label}
            {props.required && (
              <span className="text-[--error] ml-1" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          {startIcon && (
            <span className="absolute left-3 text-[--text-muted] pointer-events-none">
              {startIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            aria-invalid={error ? "true" : undefined}
            className={cn(
              "w-full h-11 bg-[--surface-inset] border border-[--surface-border] rounded-[--radius-md]",
              "text-[--text-primary] placeholder:text-[--text-muted] text-sm",
              "transition-colors duration-150",
              "focus:outline-none focus:border-[--brand] focus:ring-1 focus:ring-[--brand]",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              startIcon ? "pl-10 pr-3" : "px-3",
              endIcon ? "pr-10" : "",
              error && "border-[--error] focus:border-[--error] focus:ring-[--error]",
              className
            )}
            {...props}
          />

          {endIcon && (
            <span className="absolute right-3 text-[--text-muted] pointer-events-none">
              {endIcon}
            </span>
          )}
        </div>

        {error && (
          <p id={`${inputId}-error`} className="text-xs text-[--error]" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-[--text-muted]">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
