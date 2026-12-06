import { prisma } from "../../lib/prisma";
import { issueSessionToken } from "../../util";

export async function createSession(email: string) {
  const session = await prisma.session.create({ data: { user: { connect: { email } } } });
  return { session_id: session.id, session_token: await issueSessionToken(email, session.id) };
}

export function listSessions(email: string) {
  return prisma.session.findMany({
    where: { user: { email } },
    orderBy: { created_at: "desc" },
  });
}

export function getSession(email: string, id: string) {
  return prisma.session.findFirst({
    where: { id, user: { email } },
    include: { messages: { orderBy: [{ created_at: "asc" }, { id: "asc" }] } },
  });
}
