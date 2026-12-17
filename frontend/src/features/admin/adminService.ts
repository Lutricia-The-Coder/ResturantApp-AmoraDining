
import api from '../../services/api';
import type { AdminOrdersResponse } from '../orders/orderTypes';

// Retrieve all customer orders for the admin dashboard.
export const fetchAllOrders = async (): Promise<AdminOrdersResponse> => {
  const response = await api.get<AdminOrdersResponse>(
    '/orders/admin/all'
  );

  return response.data;
};
