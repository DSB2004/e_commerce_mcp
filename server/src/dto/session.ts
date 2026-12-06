import { z } from "zod";
import { prefixedCuid } from "../util/validation";

export const validateSessionSchema = z.object({
  session_id: prefixedCuid("session"),
  session_token: z.string().min(1).max(8192),
});
export const sessionMessageSchema = z.object({
  message: z.string().min(1).max(100000),
  response: z.string().min(1).max(1000000),
});
