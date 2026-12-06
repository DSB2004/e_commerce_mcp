import { getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getOrCreateCart } from "../services/cart";

mcp.tool(
  {
    name: "get-or-create-cart",
    description: "Find the active cart for a shopping session or create one if none exists. Returns the cart ID for viewing, updating, or checkout. If the session's cart is no longer active, returns SESSION_ENDED; start a new session to create another cart.",
    input: getOrCreateCartSchema,
  },
  async (data) => {
    try {
      return await getOrCreateCart(data);
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
