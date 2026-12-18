export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export interface OrderItem {
  id: string;
  order_id: string;
  food_item_id: string | null;
  food_name: string;
  quantity: number;
  unit_price: number;
  customizations: Record<string, unknown>;
  subtotal: number;
}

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
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface CheckoutInput {
  delivery_address: string;
}

export interface CheckoutResponse {
  message: string;
  order: Order & {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  orderId: string;
  paymentStatus: Extract<PaymentStatus, 'paid' | 'cancelled' | 'failed'>;
}

export interface OrdersResponse {
  message: string;
  orders: Order[];
}

export interface OrderResponse {
  message: string;
  order: Order;
}
export interface AdminOrder extends Order {
  customer_name: string;
  customer_surname: string;
  customer_email: string;
}

export interface AdminOrdersResponse {
  success: boolean;
  message: string;
  orders: AdminOrder[];
}