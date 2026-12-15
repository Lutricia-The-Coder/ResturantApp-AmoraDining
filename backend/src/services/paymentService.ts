
import { randomUUID } from "crypto";
import type {
  PaymentRequest,
  PaymentResult,
} from "../types/paymentTypes.js";

export const processTestPayment = async (
  paymentData: PaymentRequest
): Promise<PaymentResult> => {
  const {
    amount,
    payment_method_reference,
    order_id,
  } = paymentData;

  if (amount <= 0) {
    return {
      success: false,
      payment_reference: "",
      status: "failed",
      message: "Invalid payment amount.",
    };
  }

  if (!payment_method_reference.startsWith("pm_test_")) {
    return {
      success: false,
      payment_reference: "",
      status: "failed",
      message: "Invalid test payment method.",
    };
  }

  // Special test reference for simulating a declined payment.
  if (payment_method_reference === "pm_test_fail") {
    return {
      success: false,
      payment_reference: `test_${randomUUID()}`,
      status: "failed",
      message: "Payment was declined. Please try another payment method.",
    };
  }

  // Simulate a successful test payment.
  return {
    success: true,
    payment_reference: `test_${randomUUID()}`,
    status: "paid",
    message: `Test payment for order ${order_id} was successful.`,
  };
};
