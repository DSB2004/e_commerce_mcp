import express from "express";
import { authRouter, razorpayRouter, sessionRouter, sessionWebhookRouter } from "./routes";

export const app = express();
app.use("/webhook/v1/payment", razorpayRouter);
app.use(express.json({ limit: "2mb" }));
app.use("/webhook/v1/session", sessionWebhookRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/session", sessionRouter);
