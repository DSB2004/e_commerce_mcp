"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useConversation } from "@/store/conversation";

export function MessageComposer({
  onSend,
}: {
  onSend: (query: string) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const connection = useConversation((state) => state.connection);
  const busy = useConversation((state) => state.busy);
  const ready = connection === "ready" && !busy;
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (ready && text.trim() && (await onSend(text))) setText("");
  }
  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-3xl px-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8"
    >
      <div className="flex items-end gap-2 rounded-xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring/40">
        <Textarea
          aria-label="Message the shopping assistant"
          placeholder={
            connection === "ready"
              ? "Ask about anything in the catalog…"
              : "Start a new chat to send a message"
          }
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          disabled={!ready}
          rows={1}
          className="max-h-40 min-h-10 resize-none border-0 bg-transparent px-2 py-2.5 shadow-none focus-visible:ring-0"
        />
        <Button
          type="submit"
          size="icon"
          className="size-9 shrink-0"
          disabled={!ready || !text.trim()}
          aria-label="Send message"
        >
          <ArrowUp />
        </Button>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Enter to send · Shift + Enter for a new line
      </p>
    </form>
  );
}
