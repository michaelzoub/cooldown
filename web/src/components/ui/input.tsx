import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "ui-input h-12 w-full rounded-[var(--radius-control)] border border-[var(--border-control)] bg-surface px-3.5 text-base text-ink outline-none placeholder:text-[var(--text-placeholder)] focus:border-lilac-dark focus:ring-4 focus:ring-lilac-soft aria-[invalid=true]:border-rose-strong disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
