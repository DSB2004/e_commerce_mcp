"use client";

import { useCallback, useRef } from "react";
import { parseAgentEvent, type AgentEvent } from "@/utils/agent";
import { getSessionAction, validateSessionAction } from "@/actions/session";
import { useConversationStore } from "@/store/conversation";
import type { ActiveSession, Message } from "@/types/conversation";

export function useAgentConnection() {
  const store = useConversationStore();
  const socket = useRef<WebSocket | null>(null);
  const generation = useRef(0);
  const sending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const disconnect = useCallback(() => {
    generation.current++;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const current = socket.current;
    socket.current = null;
    if (current) {
      current.onclose = null;
      current.onmessage = null;
      current.close();
    }
    sending.current = false;
  }, []);

  const end = useCallback(
    (message: string, reason: "ended" | "disconnected" | "finished" = "ended") => {
      disconnect();
      store.setState((state) => ({
        ...state,
        active: null,
        connection: reason === "finished" ? "ended" : reason,
        checkoutStatus: reason === "finished" ? "finished" : state.checkoutStatus,
        payment: reason === "finished" ? null : state.payment,
        busy: false,
        error: message,
      }));
    },
    [disconnect, store],
  );

  const openSocket = useCallback(
    function connect(active: ActiveSession, version: number) {
      async function loadPayment() {
        store.setState((state) => ({ ...state, checkoutStatus: "pending" }));
        const result = await getSessionAction(active.id).catch(() => null);
        if (generation.current !== version) return;
        if (result?.ok && result.checkoutStatus === "finished") {
          end("", "finished");
          return;
        }
        store.setState((state) => {
          const payment = (result?.ok ? result.payment : null) ?? state.payment;
          return { ...state, payment, error: payment ? state.error : "Could not load payment details. Refresh to try again." };
        });
      }

      function onEvent(event: AgentEvent) {
        if (generation.current !== version) return;
        if (event.type === "alert" && event.session_id !== undefined && event.session_id !== active.id) return;
        if (event.type === "alert" && event.code === "SESSION_ENDED") {
          end("", "finished");
          return;
        }
        if (event.type === "checkout_ready") {
          void loadPayment();
          return;
        }
        if (event.type === "error") {
          if (
            event.code === "SESSION_TOKEN_EXPIRED" ||
            event.code === "INVALID_SESSION_TOKEN"
          ) {
            end("Your conversation has expired. Start a new chat to continue.");
            return;
          }
          sending.current = false;
          store.setState((state) => ({
            ...state,
            busy: false,
            error:
              "The assistant could not complete that request. Please try again.",
          }));
          return;
        }
        store.setState((state) => {
          if (event.type === "alert" && event.code === "SESSION_AUTHENTICATED")
            return { ...state, connection: "ready" };
          if (event.type === "start")
            return { ...state, busy: true, error: "" };
          if (event.type === "query")
            return {
              ...state,
              messages: [
                ...state.messages,
                {
                  id: crypto.randomUUID(),
                  role: "user",
                  content: event.content,
                },
              ],
            };
          if (event.type === "token" || event.type === "product" || event.type === "product_list") {
            const last = state.messages.at(-1);
            const current = last?.role === "assistant" && state.busy ? last : null;
            const reply: Message = current ?? { id: crypto.randomUUID(), role: "assistant", content: "" };
            const updated = event.type === "token"
              ? { ...reply, content: reply.content + event.content }
              : { ...reply, products: [...(reply.products ?? []), event] };
            return {
              ...state,
              messages: [...(current ? state.messages.slice(0, -1) : state.messages), updated],
            };
          }
          if (event.type === "stop") {
            sending.current = false;
            return { ...state, busy: false };
          }
          return state;
        });
      }
      try {
        const base = process.env.NEXT_PUBLIC_AGENT_WS_URL;
        if (!base) throw new Error("The shopping assistant is not configured.");
        const url = new URL(base);
        if (url.protocol !== "ws:" && url.protocol !== "wss:") throw new Error("The shopping assistant is not configured.");
        url.pathname = `${url.pathname.replace(/\/$/, "")}/chat/ws`;
        url.search = new URLSearchParams({ session: active.id }).toString();
        const connection = new WebSocket(url);
        socket.current = connection;
        connection.onopen = () => connection.send(JSON.stringify({ session_token: active.token }));
        connection.onmessage = (message) => {
          try { const event = parseAgentEvent(JSON.parse(message.data as string)); if (event) onEvent(event); }
          catch { /* Ignore malformed agent events. */ }
        };
        connection.onclose = () => {
          if (generation.current === version)
            end(
              "The connection closed. Start a new chat to continue.",
              "disconnected",
            );
        };
        timer.current = setTimeout(
          async () => {
            if (generation.current !== version) return;
            const result = await getSessionAction(active.id);
            if (generation.current !== version) return;
            if (!result.ok) { end(result.message, "disconnected"); return; }
            if (!result.active) { end("", "finished"); return; }
            disconnect();
            store.setState((state) => ({ ...state, active: result.active, connection: "connecting", checkoutStatus: result.checkoutStatus, payment: result.payment }));
            connect(result.active, generation.current);
          },
          Math.max(0, active.expiresAt - Date.now()),
        );
      } catch {
        end(
          "The shopping assistant is unavailable. Start a new chat when it is configured.",
          "disconnected",
        );
      }
    },
    [disconnect, end, store],
  );

  const send = useCallback(
    async (query: string) => {
      const active = store.state.active;
      const current = socket.current;
      if (
        !query.trim() ||
        !active ||
        !current ||
        current.readyState !== WebSocket.OPEN ||
        store.state.connection !== "ready" ||
        sending.current
      )
        return false;
      sending.current = true;
      const version = generation.current;
      store.setState((state) => ({ ...state, busy: true, error: "" }));
      try {
        if (Date.now() >= active.expiresAt) {
          end("Your conversation has expired. Start a new chat to continue.");
          return false;
        }
        const result = await validateSessionAction(active.id, active.token);
        if (generation.current !== version || socket.current !== current) return false;
        if (!result.ok) {
          if ("code" in result && result.code === "AUTH_REQUIRED") {
            end(result.message);
            store.setState((state) => ({ ...state, auth: "signed-out", sessions: [], messages: [], selectedId: null, payment: null }));
          } else if (result.status === 401) end(result.message);
          else { sending.current = false; store.setState((state) => ({ ...state, busy: false, error: result.message })); }
          return false;
        }
        if (Date.now() >= active.expiresAt) { end("Your conversation has expired. Start a new chat to continue."); return false; }
        if (current.readyState !== WebSocket.OPEN) { end("The connection closed. Start a new chat to continue.", "disconnected"); return false; }
        current.send(JSON.stringify({ query: query.trim(), session_token: active.token }));
        return true;
      } catch {
        if (generation.current === version) {
          sending.current = false;
          store.setState((state) => ({ ...state, busy: false, error: "Could not send your message." }));
        }
        return false;
      }
    },
    [end, store],
  );

  return { generation, disconnect, openSocket, send };
}
