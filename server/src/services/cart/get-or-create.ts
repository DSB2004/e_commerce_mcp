import type { CreateCartType } from "../../types";
import { CART_RESPONSE_CODE } from "../../constants";
import { CartStatus } from "../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

export const getOrCreateCart = async (data: CreateCartType) => {
  try {
    const cart = await prisma.cart.upsert({
      where: { session_id: data.session_id },
      create: { session_id: data.session_id },
      update: {},
    });
    if (cart.status === CartStatus.CHECKEDOUT) {
      return {
        success: false,
        code: CART_RESPONSE_CODE.CART_LOCKED,
        message: "This cart can be viewed but cannot be updated while checkout is in progress.",
        cartId: cart.id,
      };
    }
    if (cart.status !== CartStatus.ACTIVE) {
      return {
        success: false,
        code: CART_RESPONSE_CODE.SESSION_ENDED,
        message: "This shopping session has ended. Please start a new session to create a new cart.",
        cartId: cart.id,
      };
    }
    return { success: true, message: "Cart found or created", cartId: cart.id };
  } catch {
    throw new Error("We couldn't find or create your cart. Please try again.");
  }
};
