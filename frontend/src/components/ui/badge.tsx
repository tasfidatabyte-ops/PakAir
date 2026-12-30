import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type BadgeVariant = "neutral" | "live" | "historical" | "error";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    "bg-[var(--surface-subtle)] text-[var(--muted-foreground)] border-[var(--border)]",
  live: "bg-[var(--live-bg)] text-[var(--live-fg)] border-[var(--live-border)]",
  historical:
    "bg-[var(--notice-bg)] text-[var(--notice-fg)] border-[var(--notice-border)]",
  error:
    "bg-[var(--error-bg)] text-[var(--error-fg)] border-[var(--error-border)]",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
