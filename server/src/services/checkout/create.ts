import type { CreateCheckoutType } from "../../types";
import { createCheckoutSchema } from "../../dto";
import { CART_RESPONSE_CODE } from "../../constants";
import { CartStatus, CheckoutStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { createPayment } from "../payment";

export async function createCheckout(data: CreateCheckoutType) {
  const { cartId, billing, shipping } = createCheckoutSchema.parse(data);
  const checkout = await prisma.$transaction(async (tx) => {
    const claimed = await tx.cart.updateMany({
      where: { id: cartId, status: CartStatus.ACTIVE },
      data: { status: CartStatus.CHECKEDOUT },
    });
    if (!claimed.count) {
      const existing = await tx.checkout.findUnique({
        where: { cart_id: cartId },
      });
      if (existing?.status === CheckoutStatus.PENDING_PAYMENT) return existing;
      if (existing) {
        return {
          success: false as const,
          code: CART_RESPONSE_CODE.SESSION_ENDED,
          message:
            "This checkout is no longer available. Please start a new session to create a new cart.",
          cartId,
        };
      }
      throw new Error("Cart is not active");
    }
    const cart = await tx.cart.findUniqueOrThrow({
      where: { id: cartId },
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
        cart_id: cartId,
        sub_total: total,
        total,
        billing: { address: billing ?? {}, items },
        ...(shipping && { shipping }),
      },
    });
  });
  if ("success" in checkout) return checkout;
  const payment = await createPayment(checkout.id);
  return { checkout, payment };
}
