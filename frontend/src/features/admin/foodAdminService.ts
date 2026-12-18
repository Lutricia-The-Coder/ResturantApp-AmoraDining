import api from '../../services/api';

import type {
  FoodCategory,
  FoodCustomizationOption,
  FoodItem,
  OptionalIngredient,
} from '../menu/menuTypes';

// Retrieve all food categories.
export const fetchAdminCategories = async (): Promise<FoodCategory[]> => {
  const response = await api.get('/food/categories');
  return response.data.categories;
};

// Create a food category.
export const createAdminFoodCategory = async (
  categoryData: {
    restaurant_id: string;
    name: string;
    description?: string;
  }
): Promise<FoodCategory> => {
  const response = await api.post('/food/categories', categoryData);
  return response.data.category;
};

// Retrieve all food items, including unavailable items, for the admin dashboard.
export const fetchAdminFoodItems = async (): Promise<FoodItem[]> => {
  const response = await api.get('/food/admin/items');
  return response.data.foodItems;
};

// Create a food item.
export const createAdminFoodItem = async (
  foodItemData: {
    restaurant_id: string;
    category_id: string;
    name: string;
    description: string;
    ingredients: string;
    price: number;
    image_url?: string;
  }
): Promise<FoodItem> => {
  const response = await api.post('/food/items', foodItemData);
  return response.data.foodItem;
};

// Update a food item.
export const updateAdminFoodItem = async (
  foodItemId: string,
  foodItemData: Partial<FoodItem>
): Promise<FoodItem> => {
  const response = await api.put(
    `/food/items/${foodItemId}`,
    foodItemData
  );
  return response.data.foodItem;
};

// Delete a food item.
export const deleteAdminFoodItem = async (
  foodItemId: string
): Promise<void> => {
  await api.delete(`/food/items/${foodItemId}`);
};

export const createAdminFoodCustomization = async (optionData: {
  food_item_id: string;
  name: string;
  description?: string;
  option_type: FoodCustomizationOption['option_type'];
  additional_price: number;
}): Promise<FoodCustomizationOption> => {
  const response = await api.post<{ option: FoodCustomizationOption }>(
    '/customizations/options',
    optionData
  );
  return response.data.option;
};

export const createAdminOptionalIngredient = async (ingredientData: {
  food_item_id: string;
  name: string;
}): Promise<OptionalIngredient> => {
  const response = await api.post<{ ingredient: OptionalIngredient }>(
    '/customizations/ingredients',
    ingredientData
  );
  return response.data.ingredient;
};
