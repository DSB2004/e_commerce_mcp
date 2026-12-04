import type { CreatePaymentType } from "../../types";
import { PAYMENT_CURRENCY } from "../../constants";
import { CheckoutStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { getRazorpay } from "../../lib/razorpay";

export async function createPayment(checkoutId: CreatePaymentType) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Checkout" WHERE id = ${checkoutId} FOR UPDATE`;
    const checkout = await tx.checkout.findUniqueOrThrow({ where: { id: checkoutId } });
    if (checkout.status !== CheckoutStatus.PENDING_PAYMENT)
      throw new Error("Checkout is not awaiting payment");

    if (checkout.provider_order_id)
      return { providerOrderId: checkout.provider_order_id, amount: checkout.total, currency: PAYMENT_CURRENCY };

    const order = await getRazorpay().orders.create({
      amount: checkout.total,
      currency: PAYMENT_CURRENCY,
      notes: { checkout_id: checkout.id },
      partial_payment: false,
    });
    if (order.amount !== checkout.total || order.currency !== PAYMENT_CURRENCY)
      throw new Error("Razorpay order does not match checkout");
    await tx.checkout.update({
      where: { id: checkoutId },
      data: { provider_order_id: order.id },
    });
    return { providerOrderId: order.id, amount: checkout.total, currency: PAYMENT_CURRENCY };
  }, { timeout: 40000 });
}
