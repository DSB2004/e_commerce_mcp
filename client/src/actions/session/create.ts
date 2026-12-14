"use server";
import { sessionRequest } from "./request.ts";
import { sessionExpiry } from "./expiry.ts";
import { isRecord } from "../../utils/isRecord.ts";

export async function createSessionAction() {
  const result = await sessionRequest("/", "POST");
  if (!result.ok) return result;
  const data = result.data;
  if (!isRecord(data) || typeof data.session_id !== "string" || !/^session_[a-zA-Z0-9-]+$/.test(data.session_id) || typeof data.session_token !== "string") return { ok: false as const, status: 502, message: "The service returned an invalid session." };
  const expiresAt = sessionExpiry(data.session_token);
  if (expiresAt === null) return { ok: false as const, status: 502, message: "The service returned an invalid session." };
  if (expiresAt <= Date.now()) return { ok: false as const, status: 401, message: "The conversation has already expired." };
  return { ok: true as const, data: { id: data.session_id, token: data.session_token, expiresAt } };
}
