import { z } from "zod";
import { PAYMENT_WEBHOOK_EVENT } from "../constants/webhook";

export const webhookEventSchema = z.object({ event: z.string() });

export const paymentWebhookSchema = z.object({
  event: z.enum(PAYMENT_WEBHOOK_EVENT),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
        order_id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
      }),
    }),
  }),
});
