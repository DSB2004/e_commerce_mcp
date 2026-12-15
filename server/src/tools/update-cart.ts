import { updateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getOrCreateCart, updateCart } from "../services/cart";

mcp.tool(
  {
    name: "update-cart",
    description: `
      Add, update, or remove products from the user's cart.

      - Supply a product ID and quantity from 0 to 100. The cart is selected using the current shopping session.
      - A positive quantity adds an available product or replaces its existing quantity; it does not increment it.
      - Quantity 0 removes the product, even if it is already absent.
      - Products added or updated must be live and in stock.
      - Carts can still be viewed while checkout is in progress.
      - Wait for the result, then confirm the product and quantity or explain the outcome in plain language.
    `,
    input: updateCartSchema.omit({ cart_id: true }),
  },
  async (data) => {
    try {
      const { cartId } = await getOrCreateCart({ session_id: data.session_id });
      const result = await updateCart({ ...data, cart_id: cartId });
      return result.message;
    } catch {
      throw new Error("Could not update your cart. Check that the product is available and try again.");
    }
  },
);
