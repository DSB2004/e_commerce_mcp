"use server";
import { cookies } from "next/headers";

export async function verifyOtpAction(email: string, otp: string): Promise<{ ok: true } | { ok: false; message: string }> {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    email.length > 254 ||
    typeof otp !== "string" ||
    !/^\d{6}$/.test(otp)
  )
    return { ok: false, message: "Enter a valid email and verification code." };
  const server = process.env.COMMERCE_SERVER_URL;
  if (!server)
    return {
      ok: false,
      message: "The service is unavailable. Please try again.",
    };
  let response: Response;
  try {
    response = await fetch(`${server.replace(/\/$/, "")}/api/v1/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), otp }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return {
      ok: false,
      message: "The service is unavailable. Please try again.",
    };
  }
  if (!response.ok)
    return {
      ok: false,
      message:
        response.status === 401
          ? "That code is invalid or has expired."
          : "Unable to complete your request.",
    };
  const tokens: unknown = await response.json().catch(() => null);
  if (
    typeof tokens !== "object" ||
    tokens === null ||
    !("accessToken" in tokens) ||
    !("refreshToken" in tokens) ||
    typeof tokens.accessToken !== "string" ||
    !tokens.accessToken ||
    tokens.accessToken.length > 8192 ||
    typeof tokens.refreshToken !== "string" ||
    !tokens.refreshToken ||
    tokens.refreshToken.length > 8192
  )
    return { ok: false, message: "Unable to complete your request." };
  const jar = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  };
  jar.set("access_token", tokens.accessToken, options);
  jar.set("refresh_token", tokens.refreshToken, options);
  return { ok: true };
}
