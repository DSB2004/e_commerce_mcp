import { errors } from "jose";
import { issueAccessToken, verifyToken } from "../../util";

export async function validateTokens(accessToken: string, refreshToken: string) {
  const refresh = await verifyToken(refreshToken);
  let access;
  let expired = false;
  try {
    access = await verifyToken(accessToken);
  } catch (error) {
    if (!(error instanceof errors.JWTExpired)) throw error;
    access = await verifyToken(accessToken, true);
    expired = true;
  }
  if (
    access.type !== "access" ||
    refresh.type !== "refresh" ||
    typeof access.email !== "string" ||
    !access.email ||
    typeof access.pairId !== "string" ||
    !access.pairId ||
    access.email !== refresh.email ||
    access.pairId !== refresh.pairId
  )
    throw new Error("Invalid token pair");
  return {
    email: access.email,
    accessToken: expired
      ? await issueAccessToken(access.email, access.pairId)
      : accessToken,
    refreshToken,
    refreshed: expired,
  };
}
