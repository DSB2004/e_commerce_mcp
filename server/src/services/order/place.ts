import {
  placeOrderSchema,
  snapshotSchema,
} from "../../dto";
import type { PlaceOrderType } from "../../types";
import { PAYMENT_CURRENCY } from "../../constants";
import { CartStatus, CheckoutStatus, PaymentStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

export async function placeOrder(data: PlaceOrderType) {
  const { checkoutId } = placeOrderSchema.parse(data);

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Checkout" WHERE id = ${checkoutId} FOR UPDATE`;
    const checkout = await tx.checkout.findUniqueOrThrow({
      where: { id: checkoutId },
    });

    if (checkout.status === CheckoutStatus.COMPLETE && checkout.order_id) {
      return tx.order.findUniqueOrThrow({ where: { id: checkout.order_id } });
    }
    if (checkout.status !== CheckoutStatus.PENDING_PAYMENT)
      throw new Error("Checkout is not awaiting payment");

    const payments = await tx.payment.findMany({
      where: { checkout_id: checkoutId, status: PaymentStatus.SUCCESSFUL },
      take: 2,
    });
    const payment = payments[0];
    if (
      payments.length !== 1 ||
      !payment ||
      !payment.provider_payment_id ||
      payment.amount !== checkout.total ||
      payment.currency !== PAYMENT_CURRENCY
    ) {
      throw new Error(
        "Checkout does not have exactly one matching successful payment",
      );
    }

    const { items } = snapshotSchema.parse(checkout.billing);
    if (
      items.reduce(
        (sum, item) => sum + item.quantity * item.selling_price,
        0,
      ) !== checkout.total
    ) {
      throw new Error("Checkout items do not match the paid amount");
    }

    const cart = await tx.cart.updateMany({
      where: { id: checkout.cart_id, status: CartStatus.CHECKEDOUT },
      data: { status: CartStatus.CONVERTED },
    });
    if (!cart.count) throw new Error("Cart is not checked out");

    const order = await tx.order.create({
      data: { products: { create: items } },
    });
    await tx.payment.update({
      where: { id: payment.id },
      data: { order_id: order.id },
    });
    await tx.checkout.update({
      where: { id: checkoutId },
      data: { status: CheckoutStatus.COMPLETE, order_id: order.id },
    });
    return order;
  });
}
