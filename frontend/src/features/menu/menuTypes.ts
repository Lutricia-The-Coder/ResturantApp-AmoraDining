
export interface FoodCategory {
  id: string;
  restaurant_id: string | null;
  name: string;
  description: string | null;
  created_at: string;
}

export interface FoodItem {
  id: string;
  restaurant_id: string | null;
  category_id: string | null;
  name: string;
  description: string | null;
  ingredients: string | null;
  price: number | string;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoriesResponse {
  success: boolean;
  categories: FoodCategory[];
}

export interface FoodItemsResponse {
  success: boolean;
  foodItems: FoodItem[];
}

export interface FoodItemResponse {
  success: boolean;
  foodItem: FoodItem;
}

export interface MenuState {
  categories: FoodCategory[];
  foodItems: FoodItem[];
  selectedFoodItem: FoodItem | null;
  isLoading: boolean;
  error: string | null;
}