import z from "zod";
import { prefixedCuid } from "../util/validation";

export const getOrCreateCartSchema = z.object({
  session_id: prefixedCuid("session"),
});

export const getCartDetailsSchema = getOrCreateCartSchema.extend({
  cart_id: prefixedCuid("cart").describe("The ID of the cart to view."),
});

export const updateCartSchema = getOrCreateCartSchema.extend({
  cart_id: prefixedCuid("cart"),
  product_id: prefixedCuid("product"),
  quantity: z.number().int().min(0).max(100),
});

