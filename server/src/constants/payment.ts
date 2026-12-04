import { PaymentStatus } from "../generated/prisma/enums";

export const PAYMENT_CURRENCY = "INR";

export const RAZORPAY_PAYMENT_STATUS = {
  CREATED: "created",
  AUTHORIZED: "authorized",
  CAPTURED: "captured",
  FAILED: "failed",
} as const;

export const PAYMENT_STATUS_BY_RAZORPAY_STATUS = {
  [RAZORPAY_PAYMENT_STATUS.CREATED]: PaymentStatus.PENDING,
  [RAZORPAY_PAYMENT_STATUS.AUTHORIZED]: PaymentStatus.AUTHORISED,
  [RAZORPAY_PAYMENT_STATUS.CAPTURED]: PaymentStatus.SUCCESSFUL,
  [RAZORPAY_PAYMENT_STATUS.FAILED]: PaymentStatus.FAILED,
} as const;
