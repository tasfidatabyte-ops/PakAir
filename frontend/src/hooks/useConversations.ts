import { useSyncExternalStore } from "react";
import { getState, setState, subscribe } from "../lib/conversationStorage";
import { errorMessage, isCanceledError } from "../services/api";
import { askAssistant } from "../services/assistant";
import type { Conversation } from "../types/assistant";

const controllers = new Map<string, AbortController>();
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function patchChat(id: string, fn: (c: Conversation) => Conversation) {
  setState((s) => ({ conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) }));
}

async function request(id: string, text: string) {
  const controller = new AbortController();
  controllers.set(id, controller);
  setState((s) => ({ pending: [...s.pending, id] }));
  patchChat(id, (c) => ({ ...c, error: undefined }));
  try {
    const { answer, sources } = await askAssistant(text, controller.signal);
    patchChat(id, (c) => ({ ...c, updatedAt: Date.now(),
      messages: [...c.messages, { id: newId(), role: "assistant", content: answer, sources }] }));
  } catch (e) {
    if (!isCanceledError(e)) patchChat(id, (c) => ({ ...c, error: errorMessage(e) }));
  } finally {
    controllers.delete(id);
    setState((s) => ({ pending: s.pending.filter((p) => p !== id) }));
  }
}

function send(text: string) {
  const s = getState();
  const existing = s.conversations.find((c) => c.id === s.activeId);
  const id = existing?.id ?? newId();
  if (s.pending.includes(id)) return;
  const chat = existing ?? { id, title: text.slice(0, 60), updatedAt: 0, messages: [] };
  const updated: Conversation = { ...chat, updatedAt: Date.now(),
    messages: [...chat.messages, { id: newId(), role: "user", content: text }] };
  setState((st) => ({ activeId: id, conversations: [updated, ...st.conversations.filter((c) => c.id !== id)] }));
  void request(id, text);
}

function retry(id: string) {
  const last = getState().conversations.find((c) => c.id === id)?.messages.at(-1);
  if (last?.role === "user" && !getState().pending.includes(id)) void request(id, last.content);
}

const select = (activeId: string | null) => setState(() => ({ activeId }));
const rename = (id: string, title: string) => patchChat(id, (c) => ({ ...c, title }));
function remove(id: string) {
  controllers.get(id)?.abort();
  setState((s) => ({ conversations: s.conversations.filter((c) => c.id !== id),
    activeId: s.activeId === id ? null : s.activeId }));
}

export function useConversations() {
  const state = useSyncExternalStore(subscribe, getState);
  const active = state.conversations.find((c) => c.id === state.activeId) ?? null;
  return { ...state, active, send, retry, select, rename, remove };
}
