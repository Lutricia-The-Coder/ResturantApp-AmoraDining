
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

export interface FoodCustomizationOption {
  id: string;
  food_item_id: string;
  name: string;
  description: string | null;
  option_type: 'side' | 'drink' | 'extra';
  additional_price: number | string;
  is_available: boolean;
  created_at: string;
}

export interface OptionalIngredient {
  id: string;
  food_item_id: string;
  name: string;
  created_at: string;
}

export interface CustomizationOptionsResponse {
  success: boolean;
  options: FoodCustomizationOption[];
}

export interface OptionalIngredientsResponse {
  success: boolean;
  ingredients: OptionalIngredient[];
}
