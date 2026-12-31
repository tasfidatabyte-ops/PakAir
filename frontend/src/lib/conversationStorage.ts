import type { Conversation } from "../types/assistant";

const KEY = "pakair-insight-v1";
export interface ChatState { conversations: Conversation[]; activeId: string | null; pending: string[] }

function load(): ChatState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved?.conversations))
      return { conversations: saved.conversations, activeId: saved.activeId ?? null, pending: [] };
  } catch { /* storage blocked or damaged: start empty */ }
  return { conversations: [], activeId: null, pending: [] };
}

// Kept outside React so an answer still arrives if you visit another page.
let state = load();
const listeners = new Set<() => void>();
export const getState = () => state;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setState(patch: (s: ChatState) => Partial<ChatState>) {
  state = { ...state, ...patch(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify({ conversations: state.conversations, activeId: state.activeId }));
  } catch { /* storage full or blocked: keep chats in memory */ }
  listeners.forEach((l) => l());
}
