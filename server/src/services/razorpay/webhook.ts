import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { paymentWebhookSchema, webhookEventSchema } from "../../dto/webhook";
import { PAYMENT_WEBHOOK_EVENT } from "../../constants/webhook";
import type { WebhookRequest } from "../../types/webhook";
import { orderPaymentQueue } from "../../queues/order";
import { config } from "../../config";

export class WebhookValidationError extends Error {}

export async function handleRazorpayWebhook({
  rawBody,
  signature,
  eventId,
}: WebhookRequest) {
  const secret = config.razorpayWebhookSecret;
  if (!secret) throw new Error("Razorpay webhook secret is not configured");
  if (!/^[0-9a-f]{64}$/i.test(signature))
    throw new WebhookValidationError("Invalid webhook signature");
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex")))
    throw new WebhookValidationError("Invalid webhook signature");

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(rawBody).toString("utf8"));
  } catch {
    throw new WebhookValidationError("Invalid webhook payload");
  }
  const base = webhookEventSchema.safeParse(payload);
  if (!base.success)
    throw new WebhookValidationError("Invalid webhook payload");
  const { event } = base.data;
  if (!Object.values(PAYMENT_WEBHOOK_EVENT).some((name) => name === event))
    return { received: true, ignored: true };
  if (!eventId || eventId.length > 255)
    throw new WebhookValidationError("Invalid webhook event ID");

  const validation = paymentWebhookSchema.safeParse(payload);
  if (!validation.success)
    throw new WebhookValidationError("Invalid webhook payload");
  const parsed = validation.data;
  const { id, order_id } = parsed.payload.payment.entity;
  const jobId = createHash("sha256").update(eventId).digest("hex");
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      orderPaymentQueue.waitUntilReady(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Payment queue is unavailable")),
          3000,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
  await orderPaymentQueue.add(
    "process-payment",
    {
      event: parsed.event,
      providerPaymentId: id,
      providerOrderId: order_id,
    },
    { jobId },
  );
  return { received: true, ignored: false };
}
