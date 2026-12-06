import { z } from "zod";

const emailSchema = z.email().max(254).transform((email) => email.toLowerCase());

export const loginSchema = z.object({ email: emailSchema });
export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: z.string().regex(/^\d{6}$/),
});
export const tokensSchema = z.object({
  accessToken: z.string().min(1).max(8192),
  refreshToken: z.string().min(1).max(8192),
});
