import Razorpay from "razorpay";
import { config } from "../config";

export function getRazorpay() {
  const { razorpayKeyId, razorpayKeySecret } = config;
  if (!razorpayKeyId || !razorpayKeySecret) throw new Error("Razorpay credentials are not configured");
  const client = new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret });
  // The SDK does not expose its Axios timeout in its public type definitions.
  (client.api as unknown as { rq: { defaults: { timeout: number } } }).rq.defaults.timeout = 15000;
  return client;
}
