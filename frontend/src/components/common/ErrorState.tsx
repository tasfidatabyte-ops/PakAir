import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { cn } from "../../lib/utils";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  retryLabel = "Retry",
  compact = false,
  className,
}: ErrorStateProps) {
  if (compact) {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-col gap-3 rounded-lg border border-[var(--error-border)] bg-[var(--error-bg)] p-3.5 text-sm text-[var(--error-fg)] sm:flex-row sm:items-center sm:justify-between",
          className
        )}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{message}</p>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="shrink-0 self-start border-[var(--error-border)] bg-[var(--card)] text-[var(--error-fg)] hover:bg-[var(--card)]/80 sm:self-center"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {retryLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card
      role="alert"
      className={cn(
        "border-[var(--error-border)] bg-[var(--error-bg)] p-6",
        className
      )}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--error-fg)]"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-heading text-sm font-semibold text-[var(--error-fg)]">
              {title}
            </h3>
            <p className="mt-1 text-sm text-[var(--error-fg)]/90">{message}</p>
          </div>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="shrink-0 border-[var(--error-border)] bg-[var(--card)] text-[var(--error-fg)] hover:bg-[var(--card)]/80"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {retryLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}
