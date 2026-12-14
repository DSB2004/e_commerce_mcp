import { getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getOrCreateCart } from "../services/cart";

mcp.tool(
  {
    name: "get-or-create-cart",
    description: "Find or create the active cart for the current shopping session. Keep the returned cart ID and status internal. Use the ID for subsequent cart tool calls, then describe the cart contents to the shopper. If the session has ended, ask the shopper to start a new chat.",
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
