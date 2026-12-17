
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { MenuState } from './menuTypes';
import {
  fetchCategories,
  fetchFoodItems,
  fetchFoodItemsByCategory,
  fetchFoodItemById,
} from './menuService';

const initialState: MenuState = {
  categories: [],
  foodItems: [],
  selectedFoodItem: null,
  isLoading: false,
  error: null,
};

// Load all food categories.
export const loadCategories = createAsyncThunk(
  'menu/loadCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCategories();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to load food categories.'
      );
    }
  }
);

// Load all available food items.
export const loadFoodItems = createAsyncThunk(
  'menu/loadFoodItems',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchFoodItems();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to load food items.'
      );
    }
  }
);

// Load food items belonging to one category.
export const loadFoodItemsByCategory = createAsyncThunk(
  'menu/loadFoodItemsByCategory',
  async (categoryId: string, { rejectWithValue }) => {
    try {
      return await fetchFoodItemsByCategory(categoryId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to load category food items.'
      );
    }
  }
);

// Load one food item.
export const loadFoodItemById = createAsyncThunk(
  'menu/loadFoodItemById',
  async (foodItemId: string, { rejectWithValue }) => {
    try {
      return await fetchFoodItemById(foodItemId);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to load food item.'
      );
    }
  }
);

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    clearSelectedFoodItem: (state) => {
      state.selectedFoodItem = null;
    },
    clearMenuError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Categories
      .addCase(loadCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // All food items
      .addCase(loadFoodItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFoodItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.foodItems = action.payload;
      })
      .addCase(loadFoodItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Food items by category
      .addCase(loadFoodItemsByCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFoodItemsByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.foodItems = action.payload;
      })
      .addCase(loadFoodItemsByCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Individual food item
      .addCase(loadFoodItemById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFoodItemById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedFoodItem = action.payload;
      })
      .addCase(loadFoodItemById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedFoodItem, clearMenuError } = menuSlice.actions;

export default menuSlice.reducer;
