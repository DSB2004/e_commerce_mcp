"use server";
import { sessionRequest } from "./request.ts";
import { sessionExpiry } from "./expiry.ts";
import { isRecord } from "../../utils/isRecord.ts";

export async function validateSessionAction(id: string, token: string) {
  if (typeof id !== "string" || !/^session_[a-zA-Z0-9-]+$/.test(id) || typeof token !== "string" || !token || token.length > 8192) return { ok: false as const, status: 400, message: "Invalid session details." };
  const expiresAt = sessionExpiry(token);
  if (expiresAt === null || expiresAt <= Date.now()) return { ok: false as const, status: 401, message: "Your conversation has expired. Start a new chat to continue." };
  const result = await sessionRequest("/validate", "POST", { session_id: id, session_token: token });
  if (!result.ok) return result;
  if (!isRecord(result.data) || result.data.session_id !== id || result.data.session_token !== token || Date.now() >= expiresAt) return { ok: false as const, status: 401, message: "Your conversation has expired. Start a new chat to continue." };
  return { ok: true as const };
}
