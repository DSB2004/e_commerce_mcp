import { Router, raw } from "express";
import { handleRazorpayWebhook, WebhookValidationError } from "../services/razorpay";
import { config } from "../config";

export const razorpayRouter = Router();

razorpayRouter.post(
  "/",
  raw({ type: "application/json", limit: "1mb" }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body))
        throw new WebhookValidationError("Expected a JSON webhook body");
      const result = await handleRazorpayWebhook({
        rawBody: req.body,
        signature: req.get("x-razorpay-signature") ?? "",
        eventId: req.get("x-razorpay-event-id") ?? "",
      });
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof WebhookValidationError) {
        res.status(400).json({ received: false, message: "Invalid webhook" });
        return;
      }
      console.error("Razorpay webhook enqueue failed:", error);
      res
        .status(503)
        .json({ received: false, message: "Webhook could not be queued" });
    }
  },
);

razorpayRouter.get("/", async (req, res) => {
  res.status(200).json({ message: "Webhook working" });
});

import Razorpay from "razorpay";

razorpayRouter.get("/test-payment/:orderId", async (req, res) => {
  const keyId = config.razorpayKeyId;
  const keySecret = config.razorpayKeySecret;

  // Restrict this endpoint to development and test payments
  if (
    config.nodeEnv === "production" ||
    !keyId?.startsWith("rzp_test_") ||
    !keySecret
  ) {
    return res.sendStatus(404);
  }

  try {
    const { orderId } = req.params;

    if (!/^order_[a-zA-Z0-9]+$/.test(orderId)) {
      return res.status(400).json({
        message: "Invalid Razorpay order ID",
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.fetch(orderId);

    if (order.status === "paid") {
      return res.status(400).json({
        message: "Order already paid",
      });
    }

    const options = JSON.stringify({
      key: keyId,
      amount: order.amount_due,
      currency: order.currency,
      order_id: order.id,
      name: "E-Commerce MCP",
      description: "Test Payment",
      theme: {
        color: "#18181b",
      },
    }).replace(/</g, "\\u003c");

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).type("html").send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Razorpay Test Payment</title>
          <meta name="viewport"
                content="width=device-width, initial-scale=1" />

          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>

          <style>
            body {
              font-family: system-ui, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: #f4f4f5;
            }

            .card {
              background: white;
              padding: 32px;
              border: 1px solid #e4e4e7;
              border-radius: 16px;
              width: 340px;
            }

            button {
              width: 100%;
              padding: 14px;
              border: none;
              border-radius: 8px;
              background: #18181b;
              color: white;
              cursor: pointer;
              font-size: 16px;
            }

            pre {
              white-space: pre-wrap;
              overflow-wrap: anywhere;
              font-size: 12px;
            }
          </style>
        </head>

        <body>
          <div class="card">
            <h2>Test Payment</h2>
            <p>Order: ${orderId}</p>
            <h1>₹${Number(order.amount_due) / 100}</h1>

            <button id="pay">Pay Now</button>
            <pre id="result"></pre>
          </div>

          <script>
            const options = ${options};

            options.handler = function (response) {
              document.getElementById("result").textContent =
                "Checkout successful. Awaiting server confirmation.\\n\\n" +
                JSON.stringify(response, null, 2);

              document.getElementById("pay").disabled = true;
            };

            const rzp = new Razorpay(options);

            rzp.on("payment.failed", function (response) {
              document.getElementById("result").textContent =
                JSON.stringify(response.error, null, 2);
            });

            document.getElementById("pay").onclick = function () {
              rzp.open();
            };
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Test payment error:", error);

    return res.status(500).json({
      message: "Unable to initialize payment",
    });
  }
});
