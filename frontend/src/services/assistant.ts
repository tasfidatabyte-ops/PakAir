import type { ChatResponse } from "../types/assistant";
import { api } from "./api";

export async function askAssistant(message: string, signal: AbortSignal): Promise<ChatResponse> {
  // Answers from the language model can take longer than the default 30 s.
  const { data } = await api.post<ChatResponse>("/api/assistant/chat", { message }, { signal, timeout: 90_000 });
  if (typeof data?.answer !== "string") throw new Error("The assistant sent an unexpected response.");
  return { answer: data.answer, sources: Array.isArray(data.sources) ? data.sources : [] };
}
