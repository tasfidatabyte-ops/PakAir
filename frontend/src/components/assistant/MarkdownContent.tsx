import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const CITATION = /\[(\d+(?:\s*,\s*\d+)*)\]/g;

export function MarkdownContent({ text, ids, onCite }: { text: string; ids: number[]; onCite: (id: number) => void }) {
  // Turn [1] or [1, 2] into buttons, but only for sources the backend returned.
  const linked = text.replace(CITATION, (all, group: string) => {
    const nums = group.split(",").map(Number);
    return nums.every((n) => ids.includes(n)) ? nums.map((n) => `[\\[${n}\\]](#cite-${n})`).join("") : all;
  });
  return (
    <div className="insight-md">
      <Markdown remarkPlugins={[remarkGfm]} components={{
        a: ({ href, children }) => href?.startsWith("#cite-") ? (
          <button type="button" className="font-semibold text-[var(--link)]" onClick={() => onCite(Number(href.slice(6)))}>{children}</button>
        ) : (<a href={href} target="_blank" rel="noreferrer">{children}</a>),
        table: ({ children }) => <div className="scroll-container overflow-x-auto"><table>{children}</table></div>,
      }}>{linked}</Markdown>
    </div>
  );
}
