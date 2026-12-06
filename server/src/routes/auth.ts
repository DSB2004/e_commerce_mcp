import { Router } from "express";
import { loginSchema, tokensSchema, verifyOtpSchema } from "../dto";
import { requestOtp, validateTokens, verifyOtp } from "../services/auth";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid email" });
  if (!(await requestOtp(parsed.data.email, req.ip)))
    return res.status(429).json({ message: "Too many login attempts" });
  return res.status(202).json({ message: "OTP issued" });
});

authRouter.post("/verify", async (req, res) => {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid email or OTP format" });
  const tokens = await verifyOtp(parsed.data.email, parsed.data.otp);
  if (!tokens)
    return res.status(401).json({ message: "Invalid or expired OTP" });
  res.set("Cache-Control", "no-store");
  return res.json(tokens);
});

authRouter.post("/validate", async (req, res) => {
  const parsed = tokensSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(401).json({ message: "Invalid token pair" });
  try {
    const result = await validateTokens(
      parsed.data.accessToken,
      parsed.data.refreshToken,
    );
    res.set("Cache-Control", "no-store");
    return res.json(result);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token pair" });
  }
});
