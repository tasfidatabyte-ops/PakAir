export interface Source { id: number; filename: string; page: number | null }
export interface ChatResponse { answer: string; sources: Source[] }
export interface Message { id: string; role: "user" | "assistant"; content: string; sources?: Source[] }
export interface Conversation { id: string; title: string; updatedAt: number; messages: Message[]; error?: string }
