import api from '../../services/api';
import type {
  CheckoutInput,
  CheckoutResponse,
  OrdersResponse,
  OrderResponse,
  VerifyPaymentResponse,
} from './orderTypes';

export const createCheckout = async (
  checkoutData: CheckoutInput
): Promise<CheckoutResponse> => {
  const response = await api.post<CheckoutResponse>(
    '/orders/checkout',
    checkoutData
  );

  return response.data;
};

export const verifyPayment = async (
  reference: string
): Promise<VerifyPaymentResponse> => {
  const response = await api.post<VerifyPaymentResponse>(
    '/orders/verify-payment',
    { reference }
  );

  return response.data;
};

export const fetchOrders = async (): Promise<OrdersResponse> => {
  const response = await api.get<OrdersResponse>('/orders');

  return response.data;
};

export const fetchOrderById = async (
  orderId: string
): Promise<OrderResponse> => {
  const response = await api.get<OrderResponse>(
    `/orders/${orderId}`
  );

  return response.data;
};