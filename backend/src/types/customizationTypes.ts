export interface FoodCustomizationOption {
  id: string;
  food_item_id: string;
  name: string;
  description: string | null;
  option_type: "side" | "drink" | "extra";
  additional_price: number;
  is_available: boolean;
  created_at: Date;
}

export interface CreateCustomizationOptionInput {
  food_item_id: string;
  name: string;
  description?: string;
  option_type: "side" | "drink" | "extra";
  additional_price: number;
}

export interface UpdateCustomizationOptionInput {
  name?: string;
  description?: string;
  option_type?: "side" | "drink" | "extra";
  additional_price?: number;
  is_available?: boolean;
}

export interface OptionalIngredient {
  id: string;
  food_item_id: string;
  name: string;
  created_at: Date;
}

export interface CreateOptionalIngredientInput {
  food_item_id: string;
  name: string;
}