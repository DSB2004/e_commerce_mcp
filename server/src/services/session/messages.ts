import { prisma } from "../../lib/prisma";

export function getSessionMessages(sessionId: string) {
  return prisma.session.findUnique({
    where: { id: sessionId, is_finished: false },
    select: {
      id: true,
      messages: { orderBy: [{ created_at: "asc" }, { id: "asc" }] },
    },
  });
}

export async function addSessionMessage(
  sessionId: string,
  data: { message: string; response: string },
) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: { id: true },
  });
  if (!session) return null;
  return prisma.sessionMessage.create({ data: { session_id: session.id, ...data } });
}
