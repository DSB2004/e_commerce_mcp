"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Store, useSelector } from "@tanstack/react-store";
import type { ActiveSession, ChatCheckoutStatus, CheckoutPayment, Message, Session } from "@/types/conversation";

export type ConversationState = {
  auth: "loading" | "signed-out" | "signed-in" | "unavailable";
  sessions: Session[];
  selectedId: string | null;
  active: ActiveSession | null;
  messages: Message[];
  connection: "idle" | "connecting" | "ready" | "disconnected" | "ended";
  checkoutStatus: ChatCheckoutStatus;
  payment: CheckoutPayment | null;
  busy: boolean;
  loading: boolean;
  error: string;
};

const initial: ConversationState = { auth: "loading", sessions: [], selectedId: null, active: null, messages: [], connection: "idle", checkoutStatus: "open", payment: null, busy: false, loading: false, error: "" };
const Context = createContext<Store<ConversationState> | null>(null);

export function ConversationProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => new Store<ConversationState>(initial));
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useConversationStore() {
  const store = useContext(Context);
  if (!store) throw new Error("Conversation provider is missing.");
  return store;
}

export function useConversation<T>(selector: (state: ConversationState) => T): T {
  return useSelector(useConversationStore(), selector);
}
