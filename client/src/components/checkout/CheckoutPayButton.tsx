"use client";

import { useState } from "react";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import type { CheckoutPayment } from "@/types/conversation";

type RazorpayOptions = CheckoutPayment & {
  name: string;
  handler: () => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open(): void };
  }
}

const price = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  trailingZeroDisplay: "stripIfInteger",
});

export function CheckoutPayButton({ payment }: { payment: CheckoutPayment }) {
  const [status, setStatus] = useState<"loading" | "ready" | "open" | "submitted" | "unavailable">("loading");
  const [openFailed, setOpenFailed] = useState(false);

  function openCheckout() {
    if (status !== "ready" || !window.Razorpay) return;
    setOpenFailed(false);
    setStatus("open");
    try {
      new window.Razorpay({
        ...payment,
        name: "Commerce Assistant",
        handler: () => setStatus("submitted"),
        modal: { ondismiss: () => setStatus((value) => value === "open" ? "ready" : value) },
      }).open();
    } catch {
      setStatus("ready");
      setOpenFailed(true);
    }
  }

  return (
    <div className="flex max-w-40 shrink-0 flex-col items-end gap-1 text-right">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onReady={() => setStatus(window.Razorpay ? "ready" : "unavailable")}
        onError={() => setStatus("unavailable")}
      />
      <Button type="button" size="lg" className="tabular-nums" aria-haspopup="dialog" disabled={status !== "ready"} onClick={openCheckout}>
        {status === "submitted" ? "Payment submitted" : `Pay ${price.format(payment.amount / 100)}`}
      </Button>
      {status === "loading" && <p role="status" className="text-xs text-muted-foreground">Loading Razorpay…</p>}
      {status === "submitted" && <p role="status" className="text-xs text-muted-foreground">Waiting for confirmation.</p>}
      {status === "unavailable" && <p role="alert" className="text-xs text-destructive">Could not load Razorpay. Refresh to retry.</p>}
      {openFailed && <p role="alert" className="text-xs text-destructive">Could not open Razorpay. Try again.</p>}
    </div>
  );
}
