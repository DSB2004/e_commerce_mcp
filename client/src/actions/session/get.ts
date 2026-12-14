"use server";
import { sessionRequest } from "./request.ts";
import { isRecord } from "../../utils/isRecord.ts";
import type { Message } from "@/types/conversation";

export async function getSessionAction(id: string) {
  if (typeof id !== "string" || !/^session_[a-zA-Z0-9-]+$/.test(id)) return { ok: false as const, status: 400, message: "Invalid session details." };
  const result = await sessionRequest(`/${encodeURIComponent(id)}`, "GET");
  if (!result.ok) return result;
  const data = result.data;
  if (!isRecord(data) || !Array.isArray(data.messages) || !data.messages.every((item: unknown) => isRecord(item) && typeof item.id === "string" && typeof item.message === "string" && typeof item.response === "string")) return { ok: false as const, status: 502, message: "The service returned invalid messages." };
  const messages: Message[] = data.messages.flatMap((item) => [{ id: `${item.id}-user`, role: "user" as const, content: item.message as string }, { id: `${item.id}-assistant`, role: "assistant" as const, content: item.response as string }]);
  return { ok: true as const, data: messages };
}
