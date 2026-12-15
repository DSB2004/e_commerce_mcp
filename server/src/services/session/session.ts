import { prisma } from "../../lib/prisma";
import { issueSessionToken } from "../../util";
import { CheckoutStatus } from "../../generated/prisma/enums";
import { razorpayCheckoutOptions } from "../checkout";

export async function createSession(email: string) {
  const session = await prisma.session.create({ data: { user: { connect: { email } } } });
  return { session_id: session.id, session_token: await issueSessionToken(email, session.id) };
}

export function listSessions(email: string) {
  return prisma.session.findMany({
    where: { user: { email } },
    orderBy: { created_at: "desc" },
  });
}

export async function getSession(email: string, id: string) {
  const session = await prisma.session.findFirst({
    where: { id, user: { email } },
    include: { messages: { orderBy: [{ created_at: "asc" }, { id: "asc" }] } },
  });
  if (!session) return null;

  const checkout = await prisma.checkout.findFirst({
    where: { cart: { session_id: session.id } },
    select: { status: true, provider_order_id: true, total: true },
  });
  const pending = !session.is_finished && checkout?.status === CheckoutStatus.PENDING_PAYMENT;

  return {
    ...session,
    payment_pending: pending,
    payment: pending && checkout.provider_order_id
      ? razorpayCheckoutOptions(checkout.provider_order_id, checkout.total)
      : null,
    session_token: session.is_finished ? null : await issueSessionToken(email, session.id),
  };
}
