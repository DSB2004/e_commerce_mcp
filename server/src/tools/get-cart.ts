import { getOrCreateCartSchema } from "../dto";
import { prisma } from "../lib/prisma";
import { mcp } from "../mcp";
import { formatRupees } from "./format-price";

mcp.tool(
  {
    name: "get-cart-details",
    description: "View the products, quantities, and unit prices in the current session's cart. Wait for the result before replying. If the cart has no items, reply only: Your cart is empty. Use product IDs for cart tool calls and summarize the items to the shopper by name.",
    input: getOrCreateCartSchema,
  },
  async ({ session_id }) => {
    try {
      const cart = await prisma.cart.findUnique({
        where: { session_id },
        select: {
          products: {
            select: { product_id: true, quantity: true, product: { select: { name: true, price: true } } },
          },
        },
      });
      if (!cart?.products.length) return "Your cart is empty.";
      const items = cart.products.map(({ product_id, quantity, product }) => ({
        product_id,
        quantity,
        name: product.name,
        unit_price: formatRupees(product.price),
        item_total: formatRupees(product.price * quantity),
      }));
      const total = cart.products.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
      return JSON.stringify({ items, total: formatRupees(total) });
    } catch {
      throw new Error("Could not retrieve your cart. Please try again.");
    }
  },
);
