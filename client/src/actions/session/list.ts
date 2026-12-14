"use server";
import { sessionRequest } from "./request.ts";
import { isRecord } from "../../utils/isRecord.ts";

export async function listSessionsAction() {
  const result = await sessionRequest("/", "GET");
  if (!result.ok) return result;
  if (!Array.isArray(result.data) || !result.data.every((item: unknown) => isRecord(item) && typeof item.id === "string" && /^session_[a-zA-Z0-9-]+$/.test(item.id) && typeof item.created_at === "string" && Number.isFinite(Date.parse(item.created_at)))) return { ok: false as const, status: 502, message: "The service returned invalid conversation history." };
  return { ok: true as const, data: result.data.map((item) => ({ id: item.id as string, created_at: item.created_at as string })) };
}
