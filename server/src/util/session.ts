import { errors, jwtVerify, SignJWT } from "jose";
import { config } from "../config";

const issuer = config.jwtIssuer;
const audience = config.jwtSessionAudience;
const secret = config.jwtSecret;
if (!secret || Buffer.byteLength(secret) < 32)
  throw new Error("JWT_SECRET must contain at least 32 bytes");
const key = new TextEncoder().encode(secret);

export function issueSessionToken(email: string, sessionId: string) {
  return new SignJWT({ email, session_id: sessionId, type: "session" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key);
}

export async function verifySessionToken(token: string) {
  const options = {
    algorithms: ["HS256"],
    issuer,
    audience,
    requiredClaims: ["exp", "iat", "email", "session_id", "type"],
  };
  try {
    return { claims: (await jwtVerify(token, key, options)).payload, expired: false };
  } catch (error) {
    if (error instanceof errors.JWTExpired && error.claim === "exp") {
      return { claims: error.payload, expired: true };
    }
    throw error;
  }
}
