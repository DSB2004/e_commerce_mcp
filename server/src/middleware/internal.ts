import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { config } from "../config";

export const INTERNAL_TOKEN_HEADER = "x-internal-token";

export function matchesInternalToken(supplied: string, expected: string): boolean {
  const token = Buffer.from(supplied);
  const secret = Buffer.from(expected);
  return token.length === secret.length && timingSafeEqual(token, secret);
}

export const internalMiddleware: RequestHandler = (req, res, next) => {
  const expected = config.serverInternalToken;
  if (!expected) {
    res.status(503).json({ message: "Internal authentication is not configured" });
    return;
  }
  if (!matchesInternalToken(req.get(INTERNAL_TOKEN_HEADER) ?? "", expected)) {
    res.status(401).json({ message: "Invalid internal token" });
    return;
  }
  next();
};
