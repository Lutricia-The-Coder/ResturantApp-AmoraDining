
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { AdminOrder } from '../orders/orderTypes';
import { fetchAllOrders } from './adminService';

import type { Restaurant } from './restaurantTypes';
import {
  fetchRestaurant,
  updateRestaurant,
} from './restaurantService';

import type {
  FoodCategory,
  FoodItem,
} from '../menu/menuTypes';

import {
  fetchAdminCategories,
  createAdminFoodCategory,
  fetchAdminFoodItems,
  createAdminFoodItem,
  updateAdminFoodItem,
  deleteAdminFoodItem,
} from './foodAdminService';

interface CreateFoodItemInput {
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  ingredients: string;
  price: number;
  image_url?: string;
}

interface AdminState {
  orders: AdminOrder[];
  isLoading: boolean;
  error: string | null;

  restaurant: Restaurant | null;
  restaurantLoading: boolean;
  restaurantError: string | null;
  restaurantUpdating: boolean;

  foodItems: FoodItem[];
  foodCategories: FoodCategory[];
  foodLoading: boolean;
  foodError: string | null;
  foodSaving: boolean;
  categoryError: string | null;
  categorySaving: boolean;
}

const initialState: AdminState = {
  orders: [],
  isLoading: false,
  error: null,

  restaurant: null,
  restaurantLoading: false,
  restaurantError: null,
  restaurantUpdating: false,

  foodItems: [],
  foodCategories: [],
  foodLoading: false,
  foodError: null,
  foodSaving: false,
  categoryError: null,
  categorySaving: false,
};

// Load all customer orders.
export const loadAdminOrders = createAsyncThunk(
  'admin/loadOrders',
  async () => await fetchAllOrders()
);

// Load restaurant information.
export const loadRestaurant = createAsyncThunk(
  'admin/loadRestaurant',
  async () => await fetchRestaurant()
);

// Update restaurant information.
export const saveRestaurant = createAsyncThunk(
  'admin/saveRestaurant',
  async (restaurantData: Partial<Restaurant>) =>
    await updateRestaurant(restaurantData)
);

// Load food categories.
export const loadAdminCategories = createAsyncThunk(
  'admin/loadCategories',
  async () => await fetchAdminCategories()
);

// Create a food category.
export const addAdminFoodCategory = createAsyncThunk(
  'admin/addFoodCategory',
  async (categoryData: {
    restaurant_id: string;
    name: string;
    description?: string;
  }) => await createAdminFoodCategory(categoryData)
);

// Load food items.
export const loadAdminFoodItems = createAsyncThunk(
  'admin/loadFoodItems',
  async () => await fetchAdminFoodItems()
);

// Create a food item.
export const addAdminFoodItem = createAsyncThunk(
  'admin/addFoodItem',
  async (foodItemData: CreateFoodItemInput) =>
    await createAdminFoodItem(foodItemData)
);

// Update a food item.
export const editAdminFoodItem = createAsyncThunk(
  'admin/editFoodItem',
  async ({
    foodItemId,
    foodItemData,
  }: {
    foodItemId: string;
    foodItemData: Partial<FoodItem>;
  }) => await updateAdminFoodItem(foodItemId, foodItemData)
);

// Delete a food item.
export const removeAdminFoodItem = createAsyncThunk(
  'admin/removeFoodItem',
  async (foodItemId: string) => {
    await deleteAdminFoodItem(foodItemId);
    return foodItemId;
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,

  reducers: {
    clearAdminError: (state) => {
      state.error = null;
      state.restaurantError = null;
      state.foodError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Admin orders.
      .addCase(loadAdminOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadAdminOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
      })
      .addCase(loadAdminOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.error.message || 'Unable to load admin orders.';
      })

      // Restaurant information.
      .addCase(loadRestaurant.pending, (state) => {
        state.restaurantLoading = true;
        state.restaurantError = null;
      })
      .addCase(loadRestaurant.fulfilled, (state, action) => {
        state.restaurantLoading = false;
        state.restaurant = action.payload;
      })
      .addCase(loadRestaurant.rejected, (state, action) => {
        state.restaurantLoading = false;
        state.restaurantError =
          action.error.message || 'Unable to load restaurant information.';
      })

      .addCase(saveRestaurant.pending, (state) => {
        state.restaurantUpdating = true;
        state.restaurantError = null;
      })
      .addCase(saveRestaurant.fulfilled, (state, action) => {
        state.restaurantUpdating = false;
        state.restaurant = action.payload;
      })
      .addCase(saveRestaurant.rejected, (state, action) => {
        state.restaurantUpdating = false;
        state.restaurantError =
          action.error.message || 'Unable to update restaurant information.';
      })

      // Food categories.
      .addCase(loadAdminCategories.fulfilled, (state, action) => {
        state.foodCategories = action.payload;
      })
      .addCase(loadAdminCategories.rejected, (state, action) => {
        state.foodError =
          action.error.message || 'Unable to load food categories.';
      })

      // Create food category.
      .addCase(addAdminFoodCategory.pending, (state) => {
        state.categorySaving = true;
        state.categoryError = null;
      })
      .addCase(addAdminFoodCategory.fulfilled, (state, action) => {
        state.categorySaving = false;
        state.foodCategories.push(action.payload);
      })
      .addCase(addAdminFoodCategory.rejected, (state, action) => {
        state.categorySaving = false;
        state.categoryError =
          action.error.message || 'Unable to create food category.';
      })

      // Food items.
      .addCase(loadAdminFoodItems.pending, (state) => {
        state.foodLoading = true;
        state.foodError = null;
      })
      .addCase(loadAdminFoodItems.fulfilled, (state, action) => {
        state.foodLoading = false;
        state.foodItems = action.payload;
      })
      .addCase(loadAdminFoodItems.rejected, (state, action) => {
        state.foodLoading = false;
        state.foodError =
          action.error.message || 'Unable to load food items.';
      })

      // Create food item.
      .addCase(addAdminFoodItem.pending, (state) => {
        state.foodSaving = true;
        state.foodError = null;
      })
      .addCase(addAdminFoodItem.fulfilled, (state, action) => {
        state.foodSaving = false;
        state.foodItems.push(action.payload);
      })
      .addCase(addAdminFoodItem.rejected, (state, action) => {
        state.foodSaving = false;
        state.foodError =
          action.error.message || 'Unable to create food item.';
      })

      // Update food item.
      .addCase(editAdminFoodItem.pending, (state) => {
        state.foodSaving = true;
        state.foodError = null;
      })
      .addCase(editAdminFoodItem.fulfilled, (state, action) => {
        state.foodSaving = false;

        const index = state.foodItems.findIndex(
          (item) => item.id === action.payload.id
        );

        if (index !== -1) {
          state.foodItems[index] = action.payload;
        }
      })
      .addCase(editAdminFoodItem.rejected, (state, action) => {
        state.foodSaving = false;
        state.foodError =
          action.error.message || 'Unable to update food item.';
      })

      // Delete food item.
      .addCase(removeAdminFoodItem.fulfilled, (state, action) => {
        state.foodItems = state.foodItems.filter(
          (item) => item.id !== action.payload
        );
      })
      .addCase(removeAdminFoodItem.rejected, (state, action) => {
        state.foodError =
          action.error.message || 'Unable to delete food item.';
      });
  },
});

export const { clearAdminError } = adminSlice.actions;

export default adminSlice.reducer;
