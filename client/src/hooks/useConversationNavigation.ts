"use client";

import { useCallback, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { createSessionAction, getSessionAction, listSessionsAction } from "@/actions/session";
import { useConversationStore } from "@/store/conversation";
import { useAgentConnection } from "./useAgentConnection";
import { useChatAuthentication } from "./useChatAuthentication";

export function useConversationNavigation() {
  const store = useConversationStore();
  const router = useRouter();
  const params = useParams<{ session?: string }>();
  const sessionId = params.session ?? null;
  const creating = useRef(false);
  const { generation, disconnect, openSocket, send } = useAgentConnection();
  const { auth, refresh, logout: signOut } = useChatAuthentication();

  const logout = useCallback(async () => {
    disconnect();
    await signOut();
    disconnect();
  }, [disconnect, signOut]);

  const newChat = useCallback(async () => {
    if (creating.current) return;
    if (!process.env.NEXT_PUBLIC_AGENT_WS_URL) {
      store.setState((state) => ({ ...state, error: "The shopping assistant is not configured." }));
      return;
    }
    creating.current = true;
    disconnect();
    const version = generation.current;
    store.setState((state) => ({ ...state, loading: true, selectedId: null, active: null, messages: [], connection: "idle", checkoutStatus: "open", payment: null, busy: false, error: "" }));
    try {
      const result = await createSessionAction();
      if (generation.current !== version) return;
      if (!result.ok) { store.setState((state) => ({ ...state, loading: false, auth: "code" in result && result.code === "AUTH_REQUIRED" ? "signed-out" : state.auth, error: result.message })); return; }
      const active = result.data;
      store.setState((state) => ({ ...state, active, selectedId: active.id, loading: false, connection: "connecting" }));
      router.push(`/chat/${encodeURIComponent(active.id)}`);
      openSocket(active, version);
    } catch {
      if (generation.current === version) store.setState((state) => ({ ...state, loading: false, error: "Could not start a chat." }));
      return;
    } finally { creating.current = false; }
    try {
      const sessions = await listSessionsAction();
      if (generation.current === version && sessions.ok) store.setState((state) => ({ ...state, sessions: sessions.data }));
      else if (generation.current === version && !sessions.ok) store.setState((state) => ({ ...state, error: sessions.message }));
    } catch {
      if (generation.current === version) store.setState((state) => ({ ...state, error: "Could not refresh your conversations." }));
    }
  }, [disconnect, openSocket, router, store, generation]);

  const select = useCallback(async (id: string | null) => {
    if (store.state.selectedId === id) return;
    disconnect();
    const version = generation.current;
    store.setState((state) => ({ ...state, selectedId: id, active: null, messages: [], connection: "idle", checkoutStatus: "open", payment: null, busy: false, loading: true, error: "" }));
    if (!id) { store.setState((state) => ({ ...state, loading: false })); return; }
    try {
      const result = await getSessionAction(id);
      if (generation.current !== version) return;
      if (!result.ok) { store.setState((state) => ({ ...state, loading: false, auth: "code" in result && result.code === "AUTH_REQUIRED" ? "signed-out" : state.auth, error: result.message })); return; }
      store.setState((state) => ({
        ...state,
        messages: result.data,
        checkoutStatus: result.checkoutStatus,
        payment: result.payment,
        active: result.active,
        connection: result.active ? "connecting" : "ended",
        loading: false,
      }));
      if (result.active) openSocket(result.active, version);
    } catch {
      if (generation.current === version) store.setState((state) => ({ ...state, loading: false, error: "Could not load this conversation." }));
    }
  }, [disconnect, store, generation, openSocket]);

  useEffect(() => { if (auth === "signed-in") void select(sessionId); }, [auth, sessionId, select]);
  useEffect(() => disconnect, [disconnect]);

  return { refresh, newChat, send, logout };
}
