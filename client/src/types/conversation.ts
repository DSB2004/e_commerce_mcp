import type { ProductResult } from "../../../shared/catalog";

export type Session = { id: string; created_at: string };
export type ChatCheckoutStatus = "open" | "pending" | "finished";
export type CheckoutPayment = { key: string; order_id: string; amount: number; currency: "INR" };
export type Message = { id: string; role: "user" | "assistant"; content: string; products?: ProductResult[] };
export type ActiveSession = { id: string; token: string; expiresAt: number };
