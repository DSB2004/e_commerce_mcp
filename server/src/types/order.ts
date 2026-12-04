import type { z } from "zod";
import type { placeOrderSchema } from "../dto/order";

export type PlaceOrderType = z.infer<typeof placeOrderSchema>;
