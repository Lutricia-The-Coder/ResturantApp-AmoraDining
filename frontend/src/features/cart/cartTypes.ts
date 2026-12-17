
export interface CartItem {
  id: string;
  cart_id: string;
  food_item_id: string;
  quantity: number;
  customizations: Record<string, unknown>;
  unit_price: number;
  created_at: string;
  food_name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  subtotal: number;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
  total_amount: number;
}

export interface CartResponse {
  success: boolean;
  cart: Cart;
}

export interface AddCartItemInput {
  food_item_id: string;
  quantity: number;
  customizations?: Record<string, unknown>;
}

export interface UpdateCartItemInput {
  quantity?: number;
  customizations?: Record<string, unknown>;
}

export interface CartItemResponse {
  success: boolean;
  message: string;
  cartItem: CartItem;
}

export interface CartMessageResponse {
  success: boolean;
  message: string;
}

export interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
}
