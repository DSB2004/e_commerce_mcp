"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Clock3, LoaderCircle, LockKeyhole, Menu, ShoppingCart } from "lucide-react";
import { CheckoutPayButton } from "@/components/checkout/CheckoutPayButton";
import { ConversationSidebar } from "@/components/layout/ConversationSidebar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useConversationNavigation } from "@/hooks/useConversationNavigation";
import { useConversation } from "@/store/conversation";
import { ChatSendContext } from "@/store/chat-actions";

export function ShoppingWorkspace({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { refresh, newChat, send, logout } = useConversationNavigation();
  const auth = useConversation((state) => state.auth);
  const error = useConversation((state) => state.error);
  const connection = useConversation((state) => state.connection);
  const checkoutStatus = useConversation((state) => state.checkoutStatus);
  const payment = useConversation((state) => state.payment);
  const busy = useConversation((state) => state.busy);
  const loading = useConversation((state) => state.loading);
  const selectedId = useConversation((state) => state.selectedId);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  if (auth === "loading")
    return (
      <ChatSendContext.Provider value={send}><main
        className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground"
        role="status"
      >
        Loading your conversations…
        {children}
      </main></ChatSendContext.Provider>
    );
  if (auth === "signed-out")
    return <ChatSendContext.Provider value={send}><main className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground" role="status">Redirecting to sign in…{children}</main></ChatSendContext.Provider>;
  if (auth === "unavailable")
    return (
      <ChatSendContext.Provider value={send}><main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p role="alert" className="text-sm text-muted-foreground">
          {error}
        </p>
        <Button onClick={() => void refresh()}>Try again</Button>
        {children}
      </main></ChatSendContext.Provider>
    );
  const sidebar = (
    <ConversationSidebar
      onNew={() => {
        setSidebarOpen(false);
        void newChat();
      }}
      onSelect={(id) => {
        setSidebarOpen(false);
        router.push(`/chat/${encodeURIComponent(id)}`);
      }}
      onLogout={() => void logout()}
    />
  );
  const connecting = connection === "connecting";
  const readOnly = connection !== "ready";
  const banner = checkoutStatus === "finished"
    ? { icon: CircleCheck, title: "Chat closed", detail: "Payment confirmed. This conversation is read-only." }
    : checkoutStatus === "pending"
      ? { icon: Clock3, title: "Payment pending", detail: connecting ? undefined : readOnly ? "This conversation is read-only while disconnected." : "You can keep chatting while payment is pending." }
      : readOnly
        ? { icon: LockKeyhole, title: "This chat is read-only." }
        : null;
  const status = loading
    ? "Loading…"
    : connecting
      ? "Connecting…"
      : connection === "ready"
        ? "Connected"
        : connection === "ended"
          ? checkoutStatus === "finished" ? "Closed" : "Read-only"
          : connection === "disconnected"
            ? "Disconnected"
            : selectedId
              ? "Past conversation"
              : "Ready when you are";
  return (
    <ChatSendContext.Provider value={send}><main className="flex h-dvh min-h-0 overflow-hidden">
      <aside className="hidden w-64 shrink-0 border-r md:block">
        {sidebar}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label="Open conversations"
                  />
                }
              >
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 gap-0 p-0">
                <SheetTitle className="sr-only">Conversations</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <div>
              <p className="text-sm font-medium">Shopping assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
                {connecting && (
                  <LoaderCircle aria-hidden="true" className="size-3 shrink-0 motion-safe:animate-spin" />
                )}
                {status}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={connection !== "ready" || busy}
            onClick={() => void send("Show me my cart.")}
          >
            <ShoppingCart /> <span className="hidden sm:inline">Cart</span>
            <span className="sr-only sm:hidden">View cart</span>
          </Button>
        </header>
        {selectedId && !loading && (!connecting || checkoutStatus === "pending") && banner && (
          <div className="shrink-0 border-b bg-muted/50">
            <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-5 py-3 sm:px-8">
              <banner.icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <div role="status" className="min-w-0 flex-1">
                <p className="text-sm font-medium">{banner.title}</p>
                {banner.detail && <p className="mt-0.5 text-xs text-muted-foreground">{banner.detail}</p>}
              </div>
              {checkoutStatus === "pending" && payment && <CheckoutPayButton key={payment.order_id} payment={payment} />}
              {checkoutStatus !== "pending" && (
                <Button variant="outline" size="sm" onClick={() => void newChat()}>
                  New chat
                </Button>
              )}
            </div>
          </div>
        )}
        {children}
      </div>
    </main></ChatSendContext.Provider>
  );
}

