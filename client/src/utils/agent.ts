export type AgentEvent =
  | { type: "start" | "stop" }
  | { type: "query" | "token"; content: string }
  | { type: "alert"; code: "SESSION_AUTHENTICATED" | "SESSION_ENDED"; session_id?: string }
  | { type: "error"; code?: string };

export function parseAgentEvent(value: unknown): AgentEvent | null {
  if (typeof value !== "object" || value === null || !("type" in value)) return null;
  const event = value as Record<string, unknown>;
  if (event.type === "start" || event.type === "stop") return { type: event.type };
  if ((event.type === "query" || event.type === "token") && typeof event.content === "string") return { type: event.type, content: event.content };
  if (event.type === "alert" && (event.code === "SESSION_AUTHENTICATED" || event.code === "SESSION_ENDED") && (event.session_id === undefined || typeof event.session_id === "string")) return { type: event.type, code: event.code, session_id: event.session_id };
  if (event.type === "error") return { type: "error", code: typeof event.code === "string" ? event.code : undefined };
  return null;
}

