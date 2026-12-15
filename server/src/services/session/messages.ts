import type { z } from "zod";
import type { sessionMessageSchema } from "../../dto/session";
import { prisma } from "../../lib/prisma";

export function getSessionMessages(sessionId: string) {
  return prisma.session.findUnique({
    where: { id: sessionId, is_finished: false },
    select: {
      id: true,
      messages: {
        orderBy: [{ created_at: "asc" }, { id: "asc" }],
        select: { message: true, response: true },
      },
    },
  });
}

export async function addSessionMessage(
  sessionId: string,
  data: z.infer<typeof sessionMessageSchema>,
) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: { id: true },
  });
  if (!session) return null;
  return prisma.sessionMessage.create({ data: { session_id: session.id, ...data } });
}
