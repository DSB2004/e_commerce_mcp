import { Worker } from "bullmq";
import { ORDER_PAYMENT_QUEUE } from "../../constants/queue";
import { getRedis } from "../../lib/redis";
import type { PaymentWebhookJob } from "../../types/webhook";
import {
  acquireLock,
  formatTime,
  logLockDetails,
  releaseLock,
} from "../../util/lock";
import { recordPayment } from "../../services/payment";
import { PaymentStatus } from "../../generated/prisma/enums";
import { placeOrder } from "../../services/order";
import { sendPaymentAlert } from "../../services/notification";

export const orderWorker = new Worker<PaymentWebhookJob>(
  ORDER_PAYMENT_QUEUE,
  async (job) => {
    const { providerOrderId, event, providerPaymentId } = job.data;
    const lockKey = `order_${providerOrderId}`;
    const duration = 10 * 60;
    console.info(
      `[ORDER][${providerOrderId}][${event}][START] ${formatTime()}`,
    );
    const token = await acquireLock(lockKey, duration);
    if (!token) {
      console.info(`[ORDER][${providerOrderId}][LOCKED] Retrying job`);
      throw new Error("Order is already being processed");
    }
    try {
      logLockDetails(lockKey, duration);
      const payment = await recordPayment({
        providerOrderId,
        providerPaymentId,
      });
      if (payment.status === PaymentStatus.SUCCESSFUL) {
        const order = await placeOrder({ checkoutId: payment.checkout_id });
        await sendPaymentAlert(payment, order.id);
      }
      console.info(
        `[ORDER][${providerOrderId}][${event}][SUCCESS] ${formatTime()}`,
      );
    } catch (error) {
      console.error(
        `[ORDER][${providerOrderId}][${event}][ERROR] ${formatTime()}`,
        error,
      );
      throw error;
    } finally {
      const released = await releaseLock(lockKey, token);
      console.info(
        `[ORDER][${providerOrderId}][LOCK_${released ? "RELEASED" : "NOT_RELEASED"}] ${formatTime()}`,
      );
    }
  },
  { connection: getRedis() },
);
orderWorker.on("ready", () => console.info("[ORDER_WORKER] READY"));
orderWorker.on("error", (error) =>
  console.error("Order worker error:", error.message),
);
orderWorker.on("failed", (job, error) =>
  console.error("Payment job failed:", job?.id, error.message),
);
