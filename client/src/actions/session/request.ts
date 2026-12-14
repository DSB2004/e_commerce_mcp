import "server-only";
import { cookies } from "next/headers";

export async function sessionRequest(
  path: string,
  method: "GET" | "POST",
  body?: { session_id: string; session_token: string },
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; message: string; status: number; code?: string }
> {
  const jar = await cookies();
  const access = jar.get("access_token")?.value;
  const refresh = jar.get("refresh_token")?.value;
  if (!access || !refresh)
    return {
      ok: false,
      status: 401,
      code: "AUTH_REQUIRED",
      message: "Please sign in again.",
    };
  const server = process.env.COMMERCE_SERVER_URL;
  if (!server)
    return {
      ok: false,
      status: 503,
      message: "The service is unavailable. Please try again.",
    };
  let upstream: Response;
  try {
    upstream = await fetch(
      `${server.replace(/\/$/, "")}/api/v1/session${path}`,
      {
        method,
        headers: {
          authorization: `Bearer ${access}`,
          "x-refresh-token": refresh,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch {
    return {
      ok: false,
      status: 503,
      message: "The service is unavailable. Please try again.",
    };
  }
  if (!upstream.ok) {
    const data: unknown = await upstream.json().catch(() => null);
    const invalidAccount =
      upstream.status === 401 &&
      (path !== "/validate" ||
        (typeof data === "object" &&
          data !== null &&
          "message" in data &&
          (data.message === "Invalid token pair" ||
            data.message === "Invalid or expired token pair")));
    if (invalidAccount) {
      jar.delete("access_token");
      jar.delete("refresh_token");
    }
    return {
      ok: false,
      status: upstream.status,
      ...(invalidAccount ? { code: "AUTH_REQUIRED" } : {}),
      message: invalidAccount
        ? "Please sign in again."
        : upstream.status === 401
          ? "Your conversation has expired. Start a new chat to continue."
          : "Unable to load your conversations. Please try again.",
    };
  }
  const updatedAccess = upstream.headers.get("x-access-token");
  if (updatedAccess)
    jar.set("access_token", updatedAccess, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  return { ok: true, data: await upstream.json().catch(() => null) };
}
