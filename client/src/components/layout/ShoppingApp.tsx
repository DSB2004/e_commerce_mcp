"use client";

import type { ReactNode } from "react";
import { ShoppingWorkspace } from "@/components/layout/ShoppingWorkspace";
import { ConversationProvider } from "@/store/conversation";

export function ShoppingApp({ children }: { children: ReactNode }) {
  return <ConversationProvider><ShoppingWorkspace>{children}</ShoppingWorkspace></ConversationProvider>;
}
