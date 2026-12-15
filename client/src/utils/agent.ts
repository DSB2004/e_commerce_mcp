import type { Product, ProductList, ProductResult } from "../../../shared/catalog";
import { isRecord } from "./isRecord.ts";

export type AgentEvent =
  | { type: "start" | "stop" }
  | { type: "query"; content: string }
  | { type: "token"; content: string }
  | { type: "checkout_ready" }
  | { type: "alert"; code: "SESSION_AUTHENTICATED" | "SESSION_ENDED"; session_id?: string }
  | { type: "error"; code?: string }
  | ProductResult;

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) && value.type === "product" &&
    typeof value.id === "string" && typeof value.name === "string" &&
    (value.description === null || typeof value.description === "string") &&
    Array.isArray(value.keywords) && value.keywords.every((keyword) => typeof keyword === "string") &&
    Number.isSafeInteger(value.price) && Number.isSafeInteger(value.mrp) &&
    typeof value.in_stock === "boolean" && typeof value.is_live === "boolean" &&
    typeof value.created_at === "string" && typeof value.updated_at === "string"
  );
}

function isProductList(value: Record<string, unknown>): value is ProductList {
  return (
    value.type === "product_list" &&
    Array.isArray(value.products) && value.products.every(isProduct) &&
    Number.isSafeInteger(value.total) && Number.isSafeInteger(value.page) &&
    Number.isSafeInteger(value.pageSize) && Number.isSafeInteger(value.totalPages)
  );
}

export function parseProductResult(value: unknown): ProductResult | null {
  return isRecord(value) && (isProduct(value) || isProductList(value)) ? value : null;
}

export function parseAgentEvent(event: unknown): AgentEvent | null {
  if (!isRecord(event)) return null;
  if (event.type === "structured_content" && isRecord(event.content)) {
    if (event.content.type === "checkout_ready") return { type: "checkout_ready" };
    return parseProductResult(event.content);
  }
  if (event.type === "start" || event.type === "stop") return { type: event.type };
  if ((event.type === "query" || event.type === "token") && typeof event.content === "string") return { type: event.type, content: event.content };
  if (event.type === "alert" && (event.code === "SESSION_AUTHENTICATED" || event.code === "SESSION_ENDED") && (event.session_id === undefined || typeof event.session_id === "string")) return { type: event.type, code: event.code, session_id: event.session_id };
  if (event.type === "error") return { type: "error", code: typeof event.code === "string" ? event.code : undefined };
  return null;
}

