import { z } from "zod";
import { RAZORPAY_PAYMENT_STATUS } from "../constants/payment";

export const recordPaymentSchema = z.object({
  providerOrderId: z.string().regex(/^order_[a-zA-Z0-9]+$/),
  providerPaymentId: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
});

export const providerPaymentSchema = z.object({
  id: z.string(),
  order_id: z.string(),
  amount: z.number().int(),
  currency: z.string(),
  status: z.enum(RAZORPAY_PAYMENT_STATUS),
  method: z.string().nullish(),
  bank: z.string().nullish(),
  wallet: z.string().nullish(),
  fee: z.number().int().nullish(),
  tax: z.number().int().nullish(),
  error_code: z.string().nullish(),
  error_description: z.string().nullish(),
  error_source: z.string().nullish(),
  error_step: z.string().nullish(),
  error_reason: z.string().nullish(),
});
