import { Info } from "lucide-react";
import { cn } from "../../lib/utils";

interface NoticeBannerProps {
  children: React.ReactNode;
  className?: string;
}

export function NoticeBanner({ children, className }: NoticeBannerProps) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-[var(--notice-border)] bg-[var(--notice-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--notice-fg)] sm:text-sm",
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
