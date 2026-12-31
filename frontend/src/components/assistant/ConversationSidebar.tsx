import { useState } from "react";
import { MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useConversations } from "../../hooks/useConversations";

function group(time: number): string {
  const day = new Date(time).toDateString();
  const now = new Date();
  if (day === now.toDateString()) return "Today";
  now.setDate(now.getDate() - 1);
  return day === now.toDateString() ? "Yesterday" : "Earlier";
}

export function ConversationSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { conversations, activeId, select, rename, remove } = useConversations();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);

  const needle = query.trim().toLowerCase();
  const list = conversations
    .filter((c) => !needle || [c.title, ...c.messages.map((m) => m.content)].some((t) => t.toLowerCase().includes(needle)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const open = (id: string | null) => { select(id); onNavigate?.(); };
  const save = () => {
    if (editing?.title.trim()) rename(editing.id, editing.title.trim());
    setEditing(null);
  };
  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--surface-subtle)]";

  return (
    <div className="flex h-full flex-col gap-3 bg-[var(--card)] p-3">
      <button type="button" onClick={() => open(null)}
        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2 text-sm font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]">
        <Plus className="h-4 w-4" aria-hidden="true" /> New chat
      </button>
      <label className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2">
        <Search className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chats"
          aria-label="Search chats" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
      </label>
      <div className="scroll-container flex-1 overflow-y-auto">
        {list.length === 0 && (
          <p className="px-1 text-xs text-[var(--muted-foreground)]">
            {needle ? "No chats match your search." : "Your chats will appear here."}
          </p>
        )}
        {list.map((c, i) => (
          <div key={c.id}>
            {(i === 0 || group(list[i - 1].updatedAt) !== group(c.updatedAt)) && (
              <p className="px-1 pb-1 pt-3 text-xs text-[var(--muted-foreground)]">{group(c.updatedAt)}</p>
            )}
            {editing?.id === c.id ? (
              <input autoFocus aria-label="Chat name" value={editing.title} onBlur={save}
                onChange={(e) => setEditing({ id: c.id, title: e.target.value })}
                onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") setEditing(null); }}
                className="w-full rounded-lg border border-[var(--primary)] bg-transparent px-3 py-2 text-sm" />
            ) : (
              <div className={`flex items-center rounded-lg ${c.id === activeId ? "bg-[var(--accent-soft)]" : ""}`}>
                <button type="button" onClick={() => open(c.id)} aria-current={c.id === activeId}
                  className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm">{c.title}</button>
                <button type="button" onClick={() => setMenu(menu === c.id ? null : c.id)}
                  aria-label={`Options for ${c.title}`} className="p-2 text-[var(--muted-foreground)]">
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
            {menu === c.id && (
              <div className="mb-1 rounded-lg border border-[var(--border)]">
                <button type="button" className={item} onClick={() => { setEditing({ id: c.id, title: c.title }); setMenu(null); }}>
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Rename
                </button>
                <button type="button" className={`${item} text-[var(--error-fg)]`}
                  onClick={() => { if (window.confirm(`Delete "${c.title}"?`)) remove(c.id); setMenu(null); }}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-[var(--muted-foreground)]">Chats are saved in this browser only.</p>
    </div>
  );
}
