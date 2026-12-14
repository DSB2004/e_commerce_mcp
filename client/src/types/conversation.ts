export type Session = { id: string; created_at: string };
export type Message = { id: string; role: "user" | "assistant"; content: string };
export type ActiveSession = { id: string; token: string; expiresAt: number };
