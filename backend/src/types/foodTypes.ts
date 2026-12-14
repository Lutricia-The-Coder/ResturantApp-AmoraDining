
export interface FoodCategory {
  id: string;
  restaurant_id: string | null;
  name: string;
  description: string | null;
  created_at: Date;
}

export interface FoodItem {
  id: string;
  restaurant_id: string | null;
  category_id: string | null;
  name: string;
  description: string | null;
  ingredients: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateFoodCategoryInput {
  restaurant_id?: string;
  name: string;
  description?: string;
}

export interface CreateFoodItemInput {
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  ingredients: string;
  price: number;
  image_url?: string;
}

export interface UpdateFoodItemInput {
  category_id?: string;
  name?: string;
  description?: string;
  ingredients?: string;
  price?: number;
  image_url?: string;
  is_available?: boolean;
}
