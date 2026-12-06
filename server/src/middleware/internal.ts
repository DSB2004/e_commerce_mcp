import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { config } from "../config";

export const internalMiddleware: RequestHandler = (req, res, next) => {
  const expected = config.serverInternalToken;
  if (!expected) {
    res.status(503).json({ message: "Internal authentication is not configured" });
    return;
  }
  const supplied = Buffer.from(req.get("x-internal-token") ?? "");
  const secret = Buffer.from(expected);
  if (supplied.length !== secret.length || !timingSafeEqual(supplied, secret)) {
    res.status(401).json({ message: "Invalid internal token" });
    return;
  }
  next();
};
