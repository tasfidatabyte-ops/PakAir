import { FileText } from "lucide-react";
import type { Message } from "../../types/assistant";
import { CITATION } from "./MarkdownContent";

export function SourcesPanel({ message, highlight }: { message: Message; highlight?: number }) {
  const cited = new Set([...message.content.matchAll(CITATION)].flatMap((m) => m[1].split(",").map(Number)));
  const cards = new Map<string, { filename: string; page: number | null; ids: number[] }>();
  for (const s of message.sources ?? []) {
    const key = `${s.filename}|${s.page}`;
    const card = cards.get(key) ?? { filename: s.filename, page: s.page, ids: [] };
    card.ids.push(s.id);
    cards.set(key, card);
  }
  const all = [...cards.values()];
  const groups = [
    ["Cited in answer", all.filter((c) => c.ids.some((i) => cited.has(i)))],
    ["Also retrieved", all.filter((c) => !c.ids.some((i) => cited.has(i)))],
  ] as const;

  return (
    <div className="scroll-container h-full overflow-y-auto bg-[var(--card)] p-3">
      <h2 className="font-bold">Sources</h2>
      {groups.map(([label, list]) => list.length > 0 && (
        <section key={label}>
          <h3 className="pb-2 pt-3 text-xs font-medium text-[var(--muted-foreground)]">{label}</h3>
          <ul className="space-y-2">
            {list.map((c) => (
              <li key={c.ids.join()} className={`flex gap-2 rounded-xl border p-3 ${highlight && c.ids.includes(highlight) ? "border-[var(--primary)] bg-[var(--accent-soft)]" : "border-[var(--border)]"}`}>
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                <div className="min-w-0 text-sm">
                  <p className="break-words font-medium">{c.ids.map((i) => `[${i}]`).join(" ")} {c.filename}</p>
                  {c.page != null && <p className="text-xs text-[var(--muted-foreground)]">PDF page {c.page}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
