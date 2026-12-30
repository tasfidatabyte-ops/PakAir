import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative inline-flex w-full items-center">
    <select
      ref={ref}
      className={cn(
        "h-9 w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] pl-3 pr-9 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--slate)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      className="pointer-events-none absolute right-2.5 h-4 w-4 text-[var(--muted-foreground)]"
      aria-hidden="true"
    />
  </div>
));
Select.displayName = "Select";
