import { z } from "zod";
import { prefixedCuid } from "../util/validation";

const addressSchema = z.object({
  addressLine1: z.string().trim().min(1),
  addressLine2: z.string().trim().min(1),
  city: z.string().trim().min(1),
  pincode: z.string().trim().min(1).describe("Postal or ZIP code as text, preserving leading zeroes."),
  state: z.string().trim().min(1),
  stateCode: z.string().trim().min(1),
  country: z.string().trim().min(1),
  countryCode: z.string().trim().min(1),
  phone: z.string().trim().min(1).describe("Contact phone number as text, including country code when applicable."),
});

export const createCheckoutSchema = z.object({
  session_id: prefixedCuid("session"),
  billing: addressSchema,
  shipping: addressSchema.extend({
    notes: z.string().trim().optional(),
    instruction: z.string().trim().optional(),
  }),
});
