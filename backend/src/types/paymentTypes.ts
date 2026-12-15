export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface PaymentRequest {
  amount: number;
  payment_method_reference: string;
  order_id: string;
}

export interface PaymentResult {
  success: boolean;
  payment_reference: string;
  status: PaymentStatus;
  message: string;
}