import z from "zod";
import type { createCheckoutSchema } from "../dto";
export type CreateCheckoutType = z.infer<typeof createCheckoutSchema>;
