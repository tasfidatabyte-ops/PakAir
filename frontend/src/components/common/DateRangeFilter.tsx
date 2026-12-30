import { Calendar, AlertCircle } from "lucide-react";
import type { ISODate } from "../../types/api";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

interface DateRangeFilterProps {
  startDate: ISODate;
  endDate: ISODate;
  isAllRecords: boolean;
  validationError: string | null;
  onStartDateChange: (value: ISODate) => void;
  onEndDateChange: (value: ISODate) => void;
  onAllRecords: () => void;
  disabled?: boolean;
  className?: string;
}

export function DateRangeFilter({
  startDate,
  endDate,
  isAllRecords,
  validationError,
  onStartDateChange,
  onEndDateChange,
  onAllRecords,
  disabled = false,
  className,
}: DateRangeFilterProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex flex-col gap-1.5 sm:w-[168px]">
          <label
            htmlFor="history-start-date"
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)]"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            From
          </label>
          <Input
            id="history-start-date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(validationError)}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:w-[168px]">
          <label
            htmlFor="history-end-date"
            className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)]"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            To
          </label>
          <Input
            id="history-end-date"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(validationError)}
          />
        </div>

        <Button
          variant={isAllRecords ? "secondary" : "outline"}
          onClick={onAllRecords}
          disabled={disabled}
          className="h-9 shrink-0"
          aria-pressed={isAllRecords}
        >
          All records
        </Button>
      </div>

      {validationError && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-[var(--error-fg)]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {validationError}
        </p>
      )}
    </div>
  );
}
