import { getCartDetailsSchema, getOrCreateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { getCartDetails } from "../services/cart";

mcp.tool(
  {
    name: "get-cart-details",
    description: "Retrieve an existing cart by its cart ID, including its status and product details. Use this to review a cart, including one that can no longer be modified. Returns an error if the cart does not exist.",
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
