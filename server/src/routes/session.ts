import { Router } from "express";
import { validateSessionSchema } from "../dto";
import { tokenMiddleware } from "../middleware";
import {
  createSession,
  getSession,
  listSessions,
  validateSession,
} from "../services/session";

export const sessionRouter = Router();
sessionRouter.use(tokenMiddleware);

sessionRouter.post("/", async (_req, res) => {
  const session = await createSession(res.locals.email);
  return res.status(201).json(session);
});

sessionRouter.post("/validate", async (req, res) => {
  const parsed = validateSessionSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid session details" });
  try {
    const { session_id, session_token } = parsed.data;
    return res.json(
      await validateSession(res.locals.email, session_id, session_token),
    );
  } catch {
    return res.status(401).json({ message: "Invalid session token" });
  }
});

sessionRouter.get("/", async (_req, res) => {
  return res.json(await listSessions(res.locals.email));
});

sessionRouter.get("/:id", async (req, res) => {
  const session = await getSession(res.locals.email, req.params.id);
  if (!session) return res.status(404).json({ message: "Session not found" });
  return res.json(session);
});
