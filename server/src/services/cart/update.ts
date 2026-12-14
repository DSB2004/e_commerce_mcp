import { updateCartSchema } from "../../dto";
import type { UpdateCartType } from "../../types";
import { CART_RESPONSE_CODE } from "../../constants";
import { CartStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

export async function updateCart(data: UpdateCartType) {
  const { cart_id, session_id, product_id, quantity } = updateCartSchema.parse(data);
  return prisma.$transaction(async (tx) => {
    const carts = await tx.$queryRaw<
      { status: CartStatus }[]
    >`SELECT status FROM "Cart" WHERE id = ${cart_id} AND session_id = ${session_id} FOR UPDATE`;
    if (!carts[0]) throw new Error("Cart does not exist");
    if (carts[0].status !== CartStatus.ACTIVE) {
      if (carts[0].status === CartStatus.CHECKEDOUT) {
        return {
          success: false,
          code: CART_RESPONSE_CODE.CART_LOCKED,
          message: "This cart can be viewed but cannot be updated while checkout is in progress.",
          cartId: cart_id,
        };
      }
      return {
        success: false,
        code: CART_RESPONSE_CODE.SESSION_ENDED,
        message: "This cart is no longer available for updates. Please start a new session to create a new cart.",
        cartId: cart_id,
      };
    }

    if (quantity === 0) {
      await tx.cartProduct.deleteMany({ where: { cart_id, product_id } });
    } else {
      const product = await tx.product.findFirst({
        where: { id: product_id, is_live: true, in_stock: true },
        select: { id: true },
      });
      if (!product) throw new Error("Product does not exist or is unavailable");
      await tx.cartProduct.upsert({
        where: { cart_id_product_id: { cart_id, product_id } },
        create: { cart_id, product_id, quantity },
        update: { quantity },
      });
    }
    return { success: true, message: "Cart updated", cartId: cart_id };
  });
}
