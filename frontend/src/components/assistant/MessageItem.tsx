import { useState } from "react";
import { BookOpen, Check, Copy } from "lucide-react";
import type { Message } from "../../types/assistant";
import { CITATION, MarkdownContent } from "./MarkdownContent";

export function MessageItem({ message, onShowSources }: { message: Message; onShowSources: (cite?: number) => void }) {
  const [copied, setCopied] = useState(false);
  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-[var(--sidebar)] px-4 py-3 text-sm text-white">
        {message.content}
      </div>
    );
  }
  const sources = message.sources ?? [];
  const ids = sources.map((s) => s.id);
  const cited = [...message.content.matchAll(CITATION)].some((m) => m[1].split(",").some((n) => ids.includes(Number(n))));
  const action = "flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]";
  const copy = () => navigator.clipboard.writeText(message.content)
    .then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })
    .catch(() => setCopied(false));

  return (
    <article className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <p className="mb-2 font-heading text-sm font-bold text-[var(--accent-text)]">PakAir Insight</p>
      <MarkdownContent text={message.content} ids={ids} onCite={onShowSources} />
      {!cited && (
        <p className="mt-3 rounded-lg border border-[var(--notice-border)] bg-[var(--notice-bg)] px-3 py-2 text-xs text-[var(--notice-fg)]">
          This answer cites no source. The documents may not contain enough evidence, so check it before relying on it.
        </p>
      )}
      <div className="mt-3 flex gap-4">
        <button type="button" onClick={copy} className={action}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy"}
        </button>
        {sources.length > 0 && (
          <button type="button" onClick={() => onShowSources()} className={action}>
            <BookOpen className="h-3.5 w-3.5" /> Sources ({sources.length})
          </button>
        )}
      </div>
    </article>
  );
}
