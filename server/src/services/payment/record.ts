import { providerPaymentSchema, recordPaymentSchema } from "../../dto";
import type { RecordPaymentType } from "../../types";
import {
  PAYMENT_CURRENCY,
  PAYMENT_STATUS_BY_RAZORPAY_STATUS,
} from "../../constants";
import { PaymentStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { getRazorpay } from "../../lib/razorpay";

export async function recordPayment(data: RecordPaymentType) {
  const { providerOrderId, providerPaymentId } =
    recordPaymentSchema.parse(data);
  const payment = providerPaymentSchema.parse(
    await getRazorpay().payments.fetch(providerPaymentId),
  );
  if (payment.id !== providerPaymentId || payment.order_id !== providerOrderId)
    throw new Error("Payment does not match the Razorpay order");

  return prisma.$transaction(async (tx) => {
    const checkout = await tx.checkout.findUniqueOrThrow({
      where: { provider_order_id: providerOrderId },
    });
    await tx.$queryRaw`SELECT id FROM "Checkout" WHERE id = ${checkout.id} FOR UPDATE`;
    if (
      payment.amount !== checkout.total ||
      payment.currency !== PAYMENT_CURRENCY
    )
      throw new Error("Payment does not match the checkout amount or currency");

    const existing = await tx.payment.findUnique({
      where: { provider_payment_id: providerPaymentId },
    });
    if (
      existing &&
      (existing.provider_order_id !== providerOrderId ||
        existing.checkout_id !== checkout.id)
    )
      throw new Error("Payment does not match the checkout");
    if (existing?.status === PaymentStatus.SUCCESSFUL) return existing;

    const details = {
      status: PAYMENT_STATUS_BY_RAZORPAY_STATUS[payment.status],
      method: payment.method ?? null,
      bank: payment.bank ?? null,
      wallet: payment.wallet ?? null,
      fee: payment.fee ?? null,
      tax: payment.tax ?? null,
      error_code: payment.error_code ?? null,
      error_description: payment.error_description ?? null,
      error_source: payment.error_source ?? null,
      error_step: payment.error_step ?? null,
      error_reason: payment.error_reason ?? null,
    };
    return tx.payment.upsert({
      where: { provider_payment_id: providerPaymentId },
      create: {
        checkout_id: checkout.id,
        provider_order_id: providerOrderId,
        provider_payment_id: providerPaymentId,
        amount: payment.amount,
        currency: payment.currency,
        ...details,
      },
      update: details,
    });
  });
}
