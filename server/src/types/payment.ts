import type { z } from "zod";
import type { recordPaymentSchema } from "../dto/payment";

export type CreatePaymentType = string;
export type RecordPaymentType = z.infer<typeof recordPaymentSchema>;
