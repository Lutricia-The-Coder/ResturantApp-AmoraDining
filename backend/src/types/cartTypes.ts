export interface CartItem {
  id: string;
  cart_id: string;
  food_item_id: string;
  quantity: number;
  customizations: Record<string, unknown>;
  unit_price: number;
  created_at: Date;
}

export interface Cart {
  id: string;
  user_id: string;
  created_at: Date;
  updated_at: Date;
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

export interface CartItemResponse extends CartItem {
  food_name: string;
  description: string | null;
  image_url: string | null;
  price: number;
  subtotal: number;
}

export interface CartResponse {
  id: string;
  user_id: string;
  items: CartItemResponse[];
  total_amount: number;
}