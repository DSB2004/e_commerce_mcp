import { updateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { updateCart } from "../services/cart";

mcp.tool(
  {
    name: "update-cart",
    description: `
      Add, update, or remove products from the user's cart.

      - Supply a cart ID, product ID, and quantity from 0 to 100.
      - A positive quantity adds an available product or replaces its existing quantity; it does not increment it.
      - Quantity 0 removes the product, even if it is already absent.
      - Products added or updated must be live and in stock.
      - Only carts with ACTIVE status can be modified.
      - A checked-out cart returns CART_LOCKED and can still be viewed while checkout is in progress.
      - Other inactive carts return SESSION_ENDED; start a new session to create a new cart.
      - Wait for the result, then confirm the product and quantity or explain the outcome in plain language. Keep the cart ID and raw status internal.
    `,
    input: updateCartSchema,
  },
  async (data) => {
    try {
      return await updateCart(data);
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
