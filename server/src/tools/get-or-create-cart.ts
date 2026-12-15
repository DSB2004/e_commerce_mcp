import { getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getOrCreateCart } from "../services/cart";

mcp.tool(
  {
    name: "get-or-create-cart",
    description: "Find or create a cart for the current shopping session. Use get-cart-details to view its items.",
    input: getOrCreateCartSchema,
  },
  async (data) => {
    const result = await getOrCreateCart(data);
    return result.message;
  },
);
