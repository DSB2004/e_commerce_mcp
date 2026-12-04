import { z } from "zod";

export const placeOrderSchema = z.object({
  checkoutId: z.string().min(1),
});

export const snapshotSchema = z.object({
  items: z.array(z.object({
    product_id: z.string().min(1),
    quantity: z.number().int().positive(),
    selling_price: z.number().int().nonnegative(),
  })).min(1),
});
