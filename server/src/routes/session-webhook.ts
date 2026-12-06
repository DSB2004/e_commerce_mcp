import { Router } from "express";
import { sessionMessageSchema } from "../dto";
import { internalMiddleware } from "../middleware";
import { addSessionMessage, getSessionMessages } from "../services/session";
import { prefixedCuid } from "../util";

export const sessionWebhookRouter = Router();
sessionWebhookRouter.use(internalMiddleware);

sessionWebhookRouter.get("/:id", async (req, res) => {
  if (!prefixedCuid("session").safeParse(req.params.id).success)
    return res.status(400).json({ message: "Invalid session ID" });
  const session = await getSessionMessages(req.params.id);
  if (!session) return res.status(404).json({ message: "Session not found" });
  return res.json({ session_id: session.id, messages: session.messages });
});

sessionWebhookRouter.post("/:id", async (req, res) => {
  if (!prefixedCuid("session").safeParse(req.params.id).success)
    return res.status(400).json({ message: "Invalid session ID" });
  const parsed = sessionMessageSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid message or response" });
  const message = await addSessionMessage(req.params.id, parsed.data);
  if (!message) return res.status(404).json({ message: "Session not found" });
  return res.status(201).json(message);
});
