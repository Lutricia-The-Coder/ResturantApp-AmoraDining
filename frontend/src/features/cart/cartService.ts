
import api from '../../services/api';

import type {
  AddCartItemInput,
  Cart,
  CartMessageResponse,
  CartResponse,
  CartItemResponse,
  UpdateCartItemInput,
} from './cartTypes';

// Retrieve the customer's cart.
export const fetchCart = async (): Promise<Cart> => {
  const response = await api.get<CartResponse>('/cart');
  return response.data.cart;
};

// Add a food item to the cart.
export const addItemToCart = async (
  itemData: AddCartItemInput
): Promise<CartItemResponse> => {
  const response = await api.post<CartItemResponse>(
    '/cart/items',
    itemData
  );

  return response.data;
};

// Update a cart item's quantity or customizations.
export const updateCartItem = async (
  cartItemId: string,
  itemData: UpdateCartItemInput
): Promise<CartItemResponse> => {
  const response = await api.put<CartItemResponse>(
    `/cart/items/${cartItemId}`,
    itemData
  );

  return response.data;
};

// Remove one item from the cart.
export const removeCartItem = async (
  cartItemId: string
): Promise<CartMessageResponse> => {
  const response = await api.delete<CartMessageResponse>(
    `/cart/items/${cartItemId}`
  );

  return response.data;
};

// Clear the entire cart.
export const clearCart = async (): Promise<CartMessageResponse> => {
  const response = await api.delete<CartMessageResponse>('/cart/clear');
  return response.data;
};
