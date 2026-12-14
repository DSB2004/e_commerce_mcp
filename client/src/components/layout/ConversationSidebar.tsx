"use client";

import { LogOut, MessageSquare, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConversation } from "@/store/conversation";

export function ConversationSidebar({
  onNew,
  onSelect,
  onLogout,
}: {
  onNew: () => void;
  onSelect: (id: string) => void;
  onLogout: () => void;
}) {
  const sessions = useConversation((state) => state.sessions);
  const selectedId = useConversation((state) => state.selectedId);
  const loading = useConversation((state) => state.loading);
  return (
    <div className="flex h-full flex-col bg-sidebar px-3 py-4">
      <div className="flex h-9 items-center gap-2.5 px-2 text-sm font-semibold">
        <span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background">
          <ShoppingBag className="size-4" aria-hidden="true" />
        </span>{" "}
        Commerce Assistant
      </div>
      <Button
        variant="outline"
        className="mt-7 h-10 w-full justify-start bg-card"
        onClick={onNew}
        disabled={loading}
      >
        <Plus /> New chat
      </Button>
      <div className="mt-8 px-2 text-xs font-medium text-muted-foreground">
        Conversations
      </div>
      <nav
        aria-label="Previous conversations"
        className="mt-2 min-h-0 flex-1 overflow-y-auto"
      >
        {sessions.length === 0 ? (
          <p className="px-2 py-3 text-xs leading-5 text-muted-foreground">
            Your conversations will appear here.
          </p>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => onSelect(session.id)}
              aria-current={selectedId === session.id ? "page" : undefined}
              className="flex w-full items-center gap-2.5 rounded-md px-2 py-2.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
            >
              <MessageSquare className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {new Date(session.created_at).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </button>
          ))
        )}
      </nav>
      <Button
        variant="ghost"
        className="mt-4 justify-start text-muted-foreground"
        onClick={onLogout}
      >
        <LogOut /> Sign out
      </Button>
    </div>
  );
}
