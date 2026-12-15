"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Product } from "../../../../shared/catalog";
import { Button } from "@/components/ui/button";
import { useChatSend } from "@/store/chat-actions";
import { useConversation } from "@/store/conversation";

const MAX_CART_QUANTITY = 100;

export function ProductCartActions({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const send = useChatSend();
  const busy = useConversation((state) => state.busy);
  const canUpdateCart = useConversation((state) => state.connection === "ready" && state.checkoutStatus === "open");

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
      <div className="flex items-center rounded-lg border" role="group" aria-label={`Quantity for ${product.name}`}>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label="Decrease quantity"
          disabled={!canUpdateCart || quantity === 1}
          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
        >
          <Minus aria-hidden="true" />
        </Button>
        <output aria-label="Quantity" className="min-w-7 text-center text-sm tabular-nums">{quantity}</output>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label="Increase quantity"
          disabled={!canUpdateCart || quantity === MAX_CART_QUANTITY}
          onClick={() => setQuantity((current) => Math.min(MAX_CART_QUANTITY, current + 1))}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      <Button
        type="button"
        size="lg"
        disabled={!canUpdateCart || busy}
        onClick={() => void send(`Add ${quantity} × ${product.name} (product ID: ${product.id}) to my cart.`)}
      >
        Add to cart
      </Button>
    </div>
  );
}
