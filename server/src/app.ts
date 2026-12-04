import express from "express";
import { razorpayRouter } from "./routes";

export const app = express();
app.use("/webhook/v1/payment", razorpayRouter);
