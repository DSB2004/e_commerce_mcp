import type { RequestHandler } from "express";
import { tokensSchema } from "../dto";
import { validateTokens } from "../services/auth";

export const tokenMiddleware: RequestHandler = async (req, res, next) => {
  const authorization = req.get("authorization");
  const parsed = tokensSchema.safeParse({
    accessToken: authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : undefined,
    refreshToken: req.get("x-refresh-token"),
  });

  if (!parsed.success) {
    res.status(401).json({ message: "Invalid token pair" });
    return;
  }

  let result: Awaited<ReturnType<typeof validateTokens>>;
  try {
    result = await validateTokens(
      parsed.data.accessToken,
      parsed.data.refreshToken,
    );
  } catch {
    res.status(401).json({ message: "Invalid or expired token pair" });
    return;
  }

  res.locals.email = result.email;
  res.set("Cache-Control", "no-store");
  if (result.refreshed) {
    res.set("X-Token-Refreshed", "true");
    res.set("X-Access-Token", result.accessToken);
    res.set(
      "Access-Control-Expose-Headers",
      "X-Token-Refreshed, X-Access-Token",
    );
  }
  next();
};
