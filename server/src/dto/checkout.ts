import { z } from "zod";
import { prefixedCuid } from "../util/validation";

export const createCheckoutSchema = z.object({
  cartId: prefixedCuid("cart"),
  billing: z.record(z.string(), z.json()).optional(),
  shipping: z.record(z.string(), z.json()).optional(),
});
