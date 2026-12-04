import { getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getOrCreateCart } from "../services/cart";

mcp.tool(
  {
    name: "get-or-create-cart",
    description: "Get or create a new cart for the ongoing session.",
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
