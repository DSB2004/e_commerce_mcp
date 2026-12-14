"use client";

import { MessageComposer } from "@/components/chat/MessageComposer";
import { MessageList } from "@/components/chat/MessageList";
import { useChatSend } from "@/store/chat-actions";
import { useConversation } from "@/store/conversation";

export function ConversationView() {
  const send = useChatSend();
  const auth = useConversation((state) => state.auth);
  const error = useConversation((state) => state.error);
  if (auth !== "signed-in") return null;
  return <>
    <MessageList onSuggestion={(query) => void send(query)} />
    {error && <div role="alert" className="mx-auto mb-3 w-full max-w-3xl px-5 text-sm text-destructive sm:px-8">{error}</div>}
    <MessageComposer onSend={send} />
  </>;
}
