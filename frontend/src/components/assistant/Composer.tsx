import { useState } from "react";
import { Send } from "lucide-react";

export function Composer({ busy, onSend }: { busy: boolean; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const submit = () => {
    if (busy || !text.trim()) return;
    onSend(text.trim());
    setText("");
  };
  return (
    <div className="shrink-0 px-4 pb-3 pt-2">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 focus-within:border-[var(--primary)]">
        <textarea value={text} rows={Math.min(6, text.split("\n").length)} aria-label="Your question"
          placeholder="Ask about air quality" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
          }}
          className="min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none" />
        <button type="button" onClick={submit} disabled={busy || !text.trim()} aria-label="Send question"
          className="rounded-xl bg-[var(--primary)] p-2.5 text-[var(--primary-foreground)] disabled:opacity-40">
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-center text-xs text-[var(--muted-foreground)]">
        Each question is answered on its own, so include the city or topic. Not medical advice.
      </p>
    </div>
  );
}
