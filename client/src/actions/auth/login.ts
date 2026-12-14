"use server";

export async function loginAction(email: string): Promise<{ ok: true } | { ok: false; message: string }> {
  if (typeof email !== "string" || !email.trim() || email.length > 254)
    return { ok: false, message: "Enter a valid email address." };
  const server = process.env.COMMERCE_SERVER_URL;
  if (!server)
    return {
      ok: false,
      message: "The service is unavailable. Please try again.",
    };
  try {
    const response = await fetch(
      `${server.replace(/\/$/, "")}/api/v1/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok)
      return {
        ok: false,
        message:
          response.status === 429
            ? "Too many attempts. Please try again later."
            : "Unable to complete your request.",
      };
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: "The service is unavailable. Please try again.",
    };
  }
}
