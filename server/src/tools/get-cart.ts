import { getCartDetailsSchema } from "../dto";
import { prisma } from "../lib/prisma";
import { mcp } from "../mcp";
import { getCartDetails } from "../services/cart";

mcp.tool(
  {
    name: "get-cart-details",
    description: "Retrieve the current session's cart by its internal cart ID. Wait for the result before replying. Keep the cart ID and raw status internal. If the cart has no items, reply only: Your cart is empty. Otherwise, summarize the items in the cart in plain language.",
    input: getCartDetailsSchema,
  },
  async (data) => {
    try {
      const cart = await prisma.cart.findUnique({
        where: { id: data.cart_id, session_id: data.session_id },
        select: { id: true },
      });
      if (!cart) throw new Error("Cart does not exist");
      return await getCartDetails(data);
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
