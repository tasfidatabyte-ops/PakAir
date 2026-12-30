import { Loader2 } from "lucide-react";
import { Card } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { cn } from "../../lib/utils";

interface LoadingStateProps {
  message?: string;
  variant?: "cards" | "chart" | "table" | "spinner";
  count?: number;
  className?: string;
}

export function LoadingState({
  message,
  variant = "cards",
  count = 4,
  className,
}: LoadingStateProps) {
  if (variant === "spinner") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex items-center justify-center gap-2.5 py-6 text-sm text-[var(--muted-foreground)]",
          className
        )}
      >
        <Loader2
          className="h-4 w-4 animate-spin text-[var(--accent-text)]"
          aria-hidden="true"
        />
        <span>{message ?? "Loading…"}</span>
      </div>
    );
  }

  if (variant === "chart") {
    return (
      <Card
        role="status"
        aria-live="polite"
        aria-label={message ?? "Loading chart"}
        className={cn("p-5", className)}
      >
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        <Skeleton className="mt-5 h-[260px] w-full rounded-lg" />
      </Card>
    );
  }

  if (variant === "table") {
    return (
      <Card
        role="status"
        aria-live="polite"
        aria-label={message ?? "Loading table"}
        className={cn("p-5", className)}
      >
        <Skeleton className="h-5 w-44" />
        <div className="mt-4 space-y-2.5">
          {Array.from({ length: count }).map((_, idx) => (
            <Skeleton key={idx} className="h-9 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <div role="status" aria-live="polite" className={cn("space-y-4", className)}>
      {message && (
        <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          <Loader2
            className="h-4 w-4 animate-spin text-[var(--accent-text)]"
            aria-hidden="true"
          />
          <span>{message}</span>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <Card key={idx} className="p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-3 h-8 w-32" />
            <Skeleton className="mt-2 h-3.5 w-36" />
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
