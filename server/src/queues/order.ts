import { Queue } from "bullmq";
import { ORDER_PAYMENT_QUEUE } from "../constants/queue";
import { connection } from "../lib/redis";
import type { PaymentWebhookJob } from "../types/webhook";

export const orderPaymentQueue = new Queue<PaymentWebhookJob>(
  ORDER_PAYMENT_QUEUE,
  {
    connection: {
      ...connection,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
    },
    defaultJobOptions: {
      attempts: 8,
      backoff: { type: "exponential", delay: 5000 },
    },
  },
);

orderPaymentQueue.on("error", (error) =>
  console.error("Payment queue error:", error.message),
);
