import { mcp } from "../mcp";
import { createCheckoutSchema } from "../dto";
import { createCheckout } from "../services/checkout";

mcp.tool(
  {
    name: "create-checkout",
    description: "Start checkout for the current shopping session's cart. Supply billing and shipping addresses and contact phone numbers. Shipping notes and instructions are optional. Validates that the cart has available products and a valid total, locks it against further updates, and returns the checkout and Razorpay payment order details. Repeating the call for a checkout awaiting payment returns the existing checkout and payment order; a completed or otherwise unavailable checkout requires a new session. Creating checkout does not itself confirm payment or place an order.",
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
