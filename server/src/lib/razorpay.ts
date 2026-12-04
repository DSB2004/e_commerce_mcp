import Razorpay from "razorpay";

export function getRazorpay() {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) throw new Error("Razorpay credentials are not configured");
  const client = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
  // The SDK does not expose its Axios timeout in its public type definitions.
  (client.api as unknown as { rq: { defaults: { timeout: number } } }).rq.defaults.timeout = 15000;
  return client;
}
