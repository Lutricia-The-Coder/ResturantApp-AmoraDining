
import api from '../../services/api';
import type {
  CategoriesResponse,
  FoodItemsResponse,
  FoodItemResponse,
  FoodCustomizationOption,
OptionalIngredient,
CustomizationOptionsResponse,
OptionalIngredientsResponse,
} from './menuTypes';

// Retrieve all food categories.
export const fetchCategories = async () => {
  const response = await api.get<CategoriesResponse>('/food/categories');
  return response.data.categories;
};

// Retrieve all available food items.
export const fetchFoodItems = async () => {
  const response = await api.get<FoodItemsResponse>('/food/items');
  return response.data.foodItems;
};

// Retrieve food items belonging to a category.
export const fetchFoodItemsByCategory = async (categoryId: string) => {
  const response = await api.get<FoodItemsResponse>(
    `/food/categories/${categoryId}/items`
  );

  return response.data.foodItems;
};

// Retrieve one food item by ID.
export const fetchFoodItemById = async (foodItemId: string) => {
  const response = await api.get<FoodItemResponse>(
    `/food/items/${foodItemId}`
  );

  return response.data.foodItem;
};

export const fetchFoodCustomizations = async (
  foodItemId: string
): Promise<FoodCustomizationOption[]> => {
  const response = await api.get<CustomizationOptionsResponse>(
    `/customizations/${foodItemId}/options`
  );

  return response.data.options;
};

export const fetchOptionalIngredients = async (
  foodItemId: string
): Promise<OptionalIngredient[]> => {
  const response = await api.get<OptionalIngredientsResponse>(
    `/customizations/${foodItemId}/ingredients`
  );

  return response.data.ingredients;
};