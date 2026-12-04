import { updateCartSchema } from "../dto";
import { mcp } from "../mcp";
import { updateCart } from "../services/cart";

mcp.tool(
  {
    name: "update-cart",
    description: "add, update or remove items from cart",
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
