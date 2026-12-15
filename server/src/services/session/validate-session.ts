import { issueSessionToken, verifySessionToken } from "../../util";
import { prisma } from "../../lib/prisma";

export async function validateSession(email: string, sessionId: string, token: string) {
  const { claims, expired } = await verifySessionToken(token);
  if (claims.type !== "session" || claims.email !== email || claims.session_id !== sessionId)
    throw new Error("Invalid session token");
  const session = await prisma.session.findFirst({ where: { id: sessionId, user: { email }, is_finished: false }, select: { id: true } });
  if (!session) throw new Error("Invalid session token");

  return {
    session_id: sessionId,
    session_token: expired ? await issueSessionToken(email, sessionId) : token,
  };
}
