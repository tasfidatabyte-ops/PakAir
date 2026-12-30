import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Card } from "../ui/card";

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string | null;
  context?: string;
  icon?: ReactNode;
  className?: string;
}

export function MetricCard({
  label,
  value,
  unit,
  context,
  icon,
  className,
}: MetricCardProps) {
  return (
    <Card className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-[var(--muted-foreground)] uppercase">
          {label}
        </p>
        {icon && (
          <span className="shrink-0 text-[var(--accent-text)]" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
        <span className="tabular-nums font-heading text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {value}
        </span>
        {unit && value !== "—" && (
          <span className="text-xs font-medium text-[var(--muted-foreground)]">
            {unit}
          </span>
        )}
      </div>

      {context && (
        <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">{context}</p>
      )}
    </Card>
  );
}
