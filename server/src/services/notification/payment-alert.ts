import type { Payment } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { config } from "../../config";

export async function sendPaymentAlert(
  payment: Pick<Payment, "id" | "checkout_id" | "provider_payment_id" | "notification_sent_at">,
  orderId: string,
) {
  if (payment.notification_sent_at) return;

  const agentUrl = config.agentUrl;
  const secret = config.agentInternalToken;
  if (!agentUrl) throw new Error("AGENT_URL is required to send payment notifications");
  if (!secret) throw new Error("AGENT_INTERNAL_TOKEN is required to send payment notifications");

  const checkout = await prisma.checkout.findUniqueOrThrow({
    where: { id: payment.checkout_id },
    select: { cart: { select: { session_id: true } } },
  });
  const response = await fetch(`${agentUrl.replace(/\/$/, "")}/chat/payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Internal-Token": secret },
    body: JSON.stringify({
      session_id: checkout.cart.session_id,
      order_id: orderId,
      payment_id: payment.provider_payment_id,
    }),
    signal: AbortSignal.timeout(120000),
  });
  // Reopening a disconnected chat reads its saved payment state.
  if (response.status === 409) return;
  if (!response.ok) throw new Error(`Agent notification failed with status ${response.status}`);

  await prisma.payment.update({
    where: { id: payment.id },
    data: { notification_sent_at: new Date() },
  });
}
