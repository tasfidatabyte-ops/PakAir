import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import type { Conversation } from "../../types/assistant";
import { MessageItem } from "./MessageItem";

interface Props {
  chat: Conversation;
  loading: boolean;
  onRetry: () => void;
  onShowSources: (messageId: string, cite?: number) => void;
}

export function MessageList({ chat, loading, onRetry, onShowSources }: Props) {
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [chat.id, chat.messages.length, loading]);
  const unanswered = !loading && chat.messages.at(-1)?.role === "user";

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4" aria-live="polite">
      {chat.messages.map((m) => <MessageItem key={m.id} message={m} onShowSources={(cite) => onShowSources(m.id, cite)} />)}
      {loading && <p role="status" className="animate-pulse text-sm text-[var(--muted-foreground)]">Searching the documents and writing an answer…</p>}
      {unanswered && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-sm text-[var(--error-fg)]">
          <span>{chat.error ?? "No answer was received."}</span>
          <button type="button" onClick={onRetry} className="flex items-center gap-1 font-semibold">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
        </div>
      )}
      <div ref={end} />
    </div>
  );
}
