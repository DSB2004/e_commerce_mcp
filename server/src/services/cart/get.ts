import { getCartDetailsSchema } from "../../dto";
import type { GetCartDetailsType, GetCartDetailsResponse } from "../../types";
import { prisma } from "../../lib/prisma";
import { RESPONSE_TYPE } from "../../constants/response";

export async function getCartDetails(
  data: GetCartDetailsType,
): Promise<GetCartDetailsResponse> {
  const { cart_id } = getCartDetailsSchema.parse(data);
  const cart = await prisma.cart.findUnique({
    where: { id: cart_id },
    include: { products: { include: { product: true } } },
  });
  if (!cart) throw new Error("Cart does not exist");
  return {
    success: true,
    type: RESPONSE_TYPE.CART,
    cart: {
      ...cart,
      type: RESPONSE_TYPE.PRODUCT_LIST,
      products: cart.products.map((item) => ({
        ...item.product,
        type: RESPONSE_TYPE.PRODUCT,
      })),
    },
  };
}
