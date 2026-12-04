import { mcp } from "../mcp";
import { createCheckoutSchema } from "../dto";
import { createCheckout } from "../services/checkout";

mcp.tool(
  {
    name: "create-checkout",
    description: "Create checkout for your cart.",
    input: createCheckoutSchema,
  },
  async (data) => {
    try {
      return await createCheckout(data);
    } catch (err: any) {
      throw new Error(err.message);
    }
  },
);
