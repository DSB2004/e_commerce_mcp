import type { z } from "zod";
import type { CartStatus, Prisma, Product } from "../generated/prisma/client";
import type {
  getOrCreateCartSchema,
  getCartDetailsSchema,
  updateCartSchema,
} from "../dto/cart";
import type { RESPONSE_TYPE } from "../constants/response";

export type CreateCartType = z.infer<typeof getOrCreateCartSchema>;
export type GetCartDetailsType = z.infer<typeof getCartDetailsSchema>;
export type UpdateCartType = z.infer<typeof updateCartSchema>;
export type GetCartDetailsResponse = {
  success: true;
  type: RESPONSE_TYPE;
  cart: {
    type: RESPONSE_TYPE;
    session_id: string;
    id: string;
    status: CartStatus;
    created_at: Date;
    updated_at: Date;
    products: (Product & { type: RESPONSE_TYPE })[];
  };
};
