import { useState, type ReactNode } from "react";
import { BookOpen, MessagesSquare } from "lucide-react";
import { Composer } from "../components/assistant/Composer";
import { ConversationSidebar } from "../components/assistant/ConversationSidebar";
import { MessageList } from "../components/assistant/MessageList";
import { SourcesPanel } from "../components/assistant/SourcesPanel";
import { WelcomeScreen } from "../components/assistant/WelcomeScreen";
import { useConversations } from "../hooks/useConversations";
import "../components/assistant/assistant.css";

function Drawer({ side, onClose, children }: { side: "left" | "right"; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <button type="button" autoFocus aria-label="Close panel" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className={`absolute inset-y-0 w-80 max-w-[85vw] shadow-xl ${side === "left" ? "left-0" : "right-0"}`}>{children}</div>
    </div>
  );
}

export function AssistantPage() {
  const { active, pending, send, retry } = useConversations();
  const [drawer, setDrawer] = useState<"chats" | "sources" | null>(null);
  const [selected, setSelected] = useState<{ id: string; cite?: number } | null>(null);
  const loading = !!active && pending.includes(active.id);
  const answers = active?.messages.filter((m) => m.sources?.length) ?? [];
  const shown = answers.find((m) => m.id === selected?.id) ?? answers.at(-1);
  const panel = shown && <SourcesPanel message={shown} highlight={shown.id === selected?.id ? selected?.cite : undefined} />;
  const showSources = (id: string, cite?: number) => {
    setSelected({ id, cite });
    if (window.matchMedia("(max-width: 1279px)").matches) setDrawer("sources");
  };
  const toggle = "flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium";

  return (
    <div className="flex h-full min-h-0">
      <aside aria-label="Chats" className="hidden w-64 shrink-0 border-r border-[var(--border)] lg:block">
        <ConversationSidebar />
      </aside>
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between p-2 lg:justify-end xl:hidden">
          <button type="button" className={`${toggle} lg:hidden`} onClick={() => setDrawer("chats")}>
            <MessagesSquare className="h-4 w-4" aria-hidden="true" /> Chats
          </button>
          {shown && (
            <button type="button" className={toggle} onClick={() => setDrawer("sources")}>
              <BookOpen className="h-4 w-4" aria-hidden="true" /> Sources
            </button>
          )}
        </div>
        <div className="scroll-container min-h-0 flex-1 overflow-y-auto">
          {active ? (
            <MessageList chat={active} loading={loading} onRetry={() => retry(active.id)} onShowSources={showSources} />
          ) : (
            <WelcomeScreen onAsk={send} />
          )}
        </div>
        <Composer key={active?.id ?? "new"} busy={loading} onSend={send} />
      </section>
      {panel && <aside aria-label="Sources" className="hidden w-72 shrink-0 border-l border-[var(--border)] xl:block">{panel}</aside>}
      {drawer === "chats" && <Drawer side="left" onClose={() => setDrawer(null)}><ConversationSidebar onNavigate={() => setDrawer(null)} /></Drawer>}
      {drawer === "sources" && panel && <Drawer side="right" onClose={() => setDrawer(null)}>{panel}</Drawer>}
    </div>
  );
}

