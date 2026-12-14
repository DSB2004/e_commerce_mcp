"use client";

import { createContext, useContext } from "react";

export const ChatSendContext = createContext<((query: string) => Promise<boolean>) | null>(null);

export function useChatSend() {
  const send = useContext(ChatSendContext);
  if (!send) throw new Error("Chat provider is missing.");
  return send;
}
