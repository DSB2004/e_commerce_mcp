import { z } from "zod";
import { prefixedCuid } from "../util/validation";

export const validateSessionSchema = z.object({
  session_id: prefixedCuid("session"),
  session_token: z.string().min(1).max(8192),
});
export const sessionMessageSchema = z.object({
  message: z.string().min(1).max(100000),
  response: z.string().max(1000000),
  structured_content: z.array(z.record(z.string(), z.json())).optional(),
}).refine(({ response, structured_content }) => response.length > 0 || !!structured_content?.length);
