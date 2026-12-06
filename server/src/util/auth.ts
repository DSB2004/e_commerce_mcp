import { createHmac, randomUUID } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { config } from "../config";

const issuer = config.jwtIssuer;
const audience = config.jwtAudience;

const JWT_SECRET = config.jwtSecret;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32)
  throw new Error("JWT_SECRET must contain at least 32 bytes");
const JWT_KEY = new TextEncoder().encode(JWT_SECRET);

async function sign(email: string, pairId: string, type: "access" | "refresh") {
  return new SignJWT({ email, pairId, type })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(type === "access" ? "15m" : "7d")
    .sign(JWT_KEY);
}

export function issueAccessToken(email: string, pairId: string) {
  return sign(email, pairId, "access");
}

export async function verifyToken(token: string, allowExpired = false) {
  const options = {
    algorithms: ["HS256"],
    issuer,
    audience,
    requiredClaims: ["exp", "iat", "email", "pairId", "type"],
    ...(allowExpired ? { currentDate: new Date(0) } : {}),
  };
  return (await jwtVerify(token, JWT_KEY, options)).payload;
}

export async function issueTokens(email: string) {
  const pairId = randomUUID();
  return {
    accessToken: await sign(email, pairId, "access"),
    refreshToken: await sign(email, pairId, "refresh"),
  };
}

export const otpKey = (email: string) =>
  `auth:otp:${createHmac("sha256", JWT_SECRET).update(email).digest("hex")}`;
export const otpHash = (email: string, otp: string) =>
  createHmac("sha256", JWT_SECRET)
    .update(`${email}:${otp}`)
    .digest("hex");
