export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface Order {
  id: string;
  user_id: string;
  restaurant_id: string | null;
  delivery_address: string;
  total_amount: number;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  card_brand: string | null;
  card_last_four: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  food_item_id: string | null;
  food_name: string;
  quantity: number;
  unit_price: number;
  customizations: Record<string, unknown>;
}

export interface CreateOrderInput {
  delivery_address: string;
}

export interface OrderItemResponse extends OrderItem {
  subtotal: number;
}

export interface OrderResponse extends Order {
  items: OrderItemResponse[];
}
export interface AdminOrderResponse extends OrderResponse {
  customer_name: string;
  customer_surname: string;
  customer_email: string;
}