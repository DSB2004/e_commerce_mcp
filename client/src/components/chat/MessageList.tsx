"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, LoaderCircle, Sparkles } from "lucide-react";
import { AssistantMarkdown } from "@/components/chat/AssistantMarkdown";
import { ProductCards } from "@/components/product";
import { Button } from "@/components/ui/button";
import { useConversation } from "@/store/conversation";

export function MessageList({
  onSuggestion,
}: {
  onSuggestion: (query: string) => void;
}) {
  const messages = useConversation((state) => state.messages);
  const busy = useConversation((state) => state.busy);
  const selected = useConversation((state) => state.selectedId);
  const connection = useConversation((state) => state.connection);
  const viewport = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const [showLatest, setShowLatest] = useState(false);
  useEffect(() => {
    if (nearBottom.current && viewport.current)
      viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [messages, busy]);
  return (
    <div
      ref={viewport}
      className="relative min-h-0 flex-1 overflow-y-auto"
      onScroll={(event) => {
        const node = event.currentTarget;
        nearBottom.current =
          node.scrollHeight - node.scrollTop - node.clientHeight < 120;
        setShowLatest(!nearBottom.current);
      }}
    >
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
        {messages.length === 0 ? (
          <div className="pt-14 sm:pt-24">
            <span className="flex size-10 items-center justify-center rounded-xl border bg-card">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
              What are you looking for?
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
              Tell me what you need and I’ll help you explore the catalog,
              manage your cart, and get ready to checkout.
            </p>
            {connection === "ready" && (
              <div className="mt-7 flex flex-wrap gap-2">
                {[
                  "Show me what’s available",
                  "Help me find a gift",
                  "What’s in my cart?",
                ].map((text) => (
                  <Button
                    key={text}
                    variant="outline"
                    className="h-auto whitespace-normal py-2 text-left"
                    disabled={busy}
                    onClick={() => onSuggestion(text)}
                  >
                    {text}
                  </Button>
                ))}
              </div>
            )}
            {!selected && (
              <p className="mt-6 text-sm text-muted-foreground">
                Start a new chat to begin.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-xl bg-muted px-4 py-3 text-sm leading-6"
                      : message.products?.length
                        ? "w-full space-y-4 text-sm leading-7"
                        : "max-w-full text-sm leading-7"
                  }
                >
                  {message.content && (
                    message.role === "assistant"
                      ? <AssistantMarkdown content={message.content} />
                      : <div className="whitespace-pre-wrap">{message.content}</div>
                  )}
                  {message.products?.map((result, index, results) => {
                    const products = result.type === "product" ? [result] : result.products;
                    const showEmpty = index === 0 &&
                      !(busy && message === messages.at(-1)) &&
                      results.every((entry) => entry.type === "product_list" && entry.products.length === 0);

                    return products.length > 0 || showEmpty
                      ? <ProductCards key={index} products={products} />
                      : null;
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        {busy && (
          <p role="status" className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" />
            Working on your request…
          </p>
        )}
      </div>
      {showLatest && (
        <div className="sticky bottom-4 flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              viewport.current?.scrollTo({
                top: viewport.current.scrollHeight,
                behavior: "smooth",
              });
            }}
          >
            {" "}
            <ArrowDown /> Latest
          </Button>
        </div>
      )}
    </div>
  );
}
