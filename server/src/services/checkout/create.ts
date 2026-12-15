import type { CreateCheckoutType } from "../../types";
import { createCheckoutSchema } from "../../dto";
import { CART_RESPONSE_CODE, PAYMENT_CURRENCY } from "../../constants";
import { config } from "../../config";
import { CartStatus, CheckoutStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { createPayment } from "../payment";

export function razorpayCheckoutOptions(orderId: string, amount: number) {
  const key = config.razorpayKeyId;
  return key ? { key, order_id: orderId, amount, currency: PAYMENT_CURRENCY } : null;
}

export async function createCheckout(data: CreateCheckoutType) {
  const { session_id, billing, shipping } = createCheckoutSchema.parse(data);
  const checkout = await prisma.$transaction(async (tx) => {
    const claimed = await tx.cart.updateMany({
      where: { session_id, status: CartStatus.ACTIVE },
      data: { status: CartStatus.CHECKEDOUT },
    });
    if (!claimed.count) {
      const existing = await tx.checkout.findFirst({
        where: { cart: { session_id } },
      });
      if (existing?.status === CheckoutStatus.PENDING_PAYMENT) return existing;
      if (existing) {
        return {
          success: false as const,
          code: CART_RESPONSE_CODE.SESSION_ENDED,
          message:
            "This checkout is no longer available. Please start a new session to create a new cart.",
        };
      }
      throw new Error("This shopping session has no active cart");
    }
    const cart = await tx.cart.findUniqueOrThrow({
      where: { session_id },
      include: { products: { include: { product: true } } },
    });
    console.log(cart);
    if (
      !cart.products.length ||
      cart.products.some(
        ({ quantity, product }) =>
          !Number.isSafeInteger(quantity) ||
          quantity < 1 ||
          !product.is_live ||
          !product.in_stock ||
          product.price < 0,
      )
    ) {
      throw new Error("Cart is empty or contains unavailable products");
    }
    const items = cart.products.map(({ product_id, quantity, product }) => ({
      product_id,
      quantity,
      selling_price: product.price,
    }));
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.selling_price,
      0,
    );
    if (!Number.isSafeInteger(total) || total < 100 || total > 2147483647)
      throw new Error("Invalid checkout total");
    // shortcut: line items live in billing JSON until the schema supports checkout items.
    return tx.checkout.create({
      data: {
        cart_id: cart.id,
        sub_total: total,
        total,
        billing: { address: billing, items },
        shipping,
      },
    });
  });
  if ("success" in checkout) return checkout;
  const { providerOrderId, amount } = await createPayment(checkout.id);
  const payment = razorpayCheckoutOptions(providerOrderId, amount);
  if (!payment) throw new Error("Payment is currently unavailable");
  return { payment };
}
