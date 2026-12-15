import type { CheckoutPayment } from "../types/conversation";
import { isRecord } from "./isRecord.ts";

export function parseCheckoutPayment(value: unknown): CheckoutPayment | null {
  if (!isRecord(value)) return null;
  const { key, order_id, amount, currency } = value;
  if (typeof key !== "string" || !/^rzp_(test|live)_[a-zA-Z0-9]+$/.test(key) ||
      typeof order_id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(order_id) ||
      typeof amount !== "number" || !Number.isSafeInteger(amount) || amount < 100 || currency !== "INR") return null;
  return { key, order_id, amount, currency };
}
