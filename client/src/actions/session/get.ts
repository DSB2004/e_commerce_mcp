"use server";
import { sessionRequest } from "./request.ts";
import { isRecord } from "../../utils/isRecord.ts";
import { parseCheckoutPayment } from "../../utils/checkout-payment.ts";
import { parseProductResult } from "../../utils/agent.ts";
import { sessionExpiry } from "./expiry.ts";
import type { ChatCheckoutStatus, Message } from "@/types/conversation";

function isSessionMessage(value: unknown): value is {
  id: string;
  message: string;
  response: string;
  structured_content?: unknown;
} {
  return isRecord(value) && typeof value.id === "string" &&
    typeof value.message === "string" && typeof value.response === "string";
}

export async function getSessionAction(id: string) {
  if (typeof id !== "string" || !/^session_[a-zA-Z0-9-]+$/.test(id)) return { ok: false as const, status: 400, message: "Invalid session details." };
  const result = await sessionRequest(`/${encodeURIComponent(id)}`, "GET");
  if (!result.ok) return result;
  const data = result.data;
  if (!isRecord(data) || !Array.isArray(data.messages) || !data.messages.every(isSessionMessage)) return { ok: false as const, status: 502, message: "The service returned invalid messages." };
  const messages: Message[] = data.messages.flatMap((item): Message[] => {
    const products = Array.isArray(item.structured_content)
      ? item.structured_content.map(parseProductResult).filter((product) => product !== null)
      : [];
    return [
      { id: `${item.id}-user`, role: "user", content: item.message },
      { id: `${item.id}-assistant`, role: "assistant", content: item.response, products },
    ];
  });
  const checkoutStatus: ChatCheckoutStatus = data.is_finished === true ? "finished" : data.payment_pending === true ? "pending" : "open";
  const token = typeof data.session_token === "string" ? data.session_token : "";
  const expiresAt = token ? sessionExpiry(token) : null;
  if (checkoutStatus !== "finished" && (!token || expiresAt === null || expiresAt <= Date.now())) return { ok: false as const, status: 502, message: "Could not reconnect to this conversation." };
  const payment = checkoutStatus === "pending" ? parseCheckoutPayment(data.payment) : null;
  return { ok: true as const, data: messages, checkoutStatus, payment, active: token && expiresAt ? { id, token, expiresAt } : null };
}
