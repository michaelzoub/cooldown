import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "ui-button inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] border px-3.5 text-sm font-medium tracking-[-0.01em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-dark disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "border-transparent text-white shadow-[var(--shadow-button)] disabled:opacity-45 disabled:shadow-none",
        secondary: "border-line bg-surface text-ink shadow-[var(--shadow-button)] disabled:bg-[var(--surface-subtle)] disabled:text-muted disabled:shadow-none",
        ghost: "border-transparent bg-transparent text-muted disabled:text-muted/50",
        destructive: "border-rose-strong bg-rose-soft text-rose-strong shadow-[var(--shadow-button)] disabled:opacity-50 disabled:shadow-none",
      },
      size: {
        default: "h-10",
        sm: "h-9 min-h-9 px-3 text-xs",
        lg: "h-11 px-4.5 text-sm",
        icon: "size-10 px-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      {...props}
    />
  );
}
