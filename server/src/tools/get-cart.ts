import { getCartDetailsSchema, getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getCartDetails } from "../services/cart";

mcp.tool(
  {
    name: "get-cart-details",
    description: "Get cart details",
    input: getCartDetailsSchema,
  },
  async (data) => {
    try {
      return await getCartDetails(data);
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
