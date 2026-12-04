import type { z } from "zod";
import type { paymentWebhookSchema } from "../dto/webhook";

export type PaymentWebhookEvent = z.infer<typeof paymentWebhookSchema>["event"];
export type PaymentWebhookJob = {
  event: PaymentWebhookEvent;
  providerPaymentId: string;
  providerOrderId: string;
};

export type WebhookRequest = {
  rawBody: Uint8Array;
  signature: string;
  eventId: string;
};
