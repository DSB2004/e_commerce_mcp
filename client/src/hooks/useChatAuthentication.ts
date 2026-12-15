"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { logoutAction } from "@/actions/auth";
import { listSessionsAction } from "@/actions/session";
import { useConversation, useConversationStore } from "@/store/conversation";

export function useChatAuthentication() {
  const store = useConversationStore();
  const router = useRouter();
  const pathname = usePathname();
  const auth = useConversation((state) => state.auth);
  const signingOut = useRef(false);
  const refreshVersion = useRef(0);

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    try {
      const result = await listSessionsAction();
      if (version === refreshVersion.current) {
        if (!result.ok) store.setState((state) => ({ ...state, auth: result.status === 401 ? "signed-out" : "unavailable", error: result.message }));
        else { sessionStorage.removeItem("login_email"); store.setState((state) => ({ ...state, auth: "signed-in", sessions: result.data, error: "" })); }
      }
    } catch {
      if (version === refreshVersion.current) store.setState((state) => ({ ...state, auth: "unavailable", error: "Could not load your conversations." }));
    }
  }, [store]);

  const logout = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    refreshVersion.current++;
    try {
      await logoutAction();
      sessionStorage.removeItem("login_return_to");
      sessionStorage.removeItem("login_email");
      router.replace("/login");
      store.setState(() => ({ auth: "signed-out", sessions: [], selectedId: null, active: null, messages: [], connection: "idle", checkoutStatus: "open", payment: null, busy: false, loading: false, error: "" }));
    } catch {
      signingOut.current = false;
      store.setState((state) => ({ ...state, active: null, connection: "disconnected", busy: false, error: "Could not sign out. Please try again." }));
    }
  }, [router, store]);

  useEffect(() => { const guard = refreshVersion; void refresh(); return () => { guard.current++; }; }, [refresh]);
  useEffect(() => { if (auth === "signed-out") { if (!signingOut.current && /^\/chat\/session_[a-zA-Z0-9-]+$/.test(pathname)) sessionStorage.setItem("login_return_to", pathname); router.replace("/login"); } }, [auth, pathname, router]);
  return { auth, refresh, logout };
}
