import { ToolResult } from "@prefecthq/fastmcp-ts/server";
import { mcp } from "../mcp";
import { createCheckoutSchema } from "../dto";
import { createCheckout } from "../services/checkout";

mcp.tool(
  {
    name: "create-checkout",
    description: "Prepare payment for the current shopping session's cart. Supply billing and shipping addresses and contact phone numbers. Shipping notes and instructions are optional. Repeating the call while payment is due reuses the existing payment order. On success, direct the customer to the Pay button in chat. Payment is confirmed after the customer pays.",
    input: createCheckoutSchema,
  },
  async (data) => {
    const result = await createCheckout(data);
    if ("success" in result) return result.message;

    return new ToolResult({
      content: [{ type: "text", text: "Checkout is ready. Use the Pay button in chat to open Razorpay." }],
      structuredContent: { payment: result.payment },
    });
  },
);
