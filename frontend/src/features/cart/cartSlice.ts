
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type {
  AddCartItemInput,
  Cart,
  CartState,
  UpdateCartItemInput,
} from './cartTypes';

import {
  fetchCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from './cartService';

import type { RootState } from '../../store/store';

const initialState: CartState = {
  cart: null,
  isLoading: false,
  error: null,
};

// Retrieve the customer's cart.
export const loadCart = createAsyncThunk<
  Cart,
  void,
  { rejectValue: string }
>(
  'cart/loadCart',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCart();
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to load shopping cart.'
      );
    }
  }
);

// Add an item to the cart.
export const addCartItem = createAsyncThunk<
  void,
  AddCartItemInput,
  { rejectValue: string }
>(
  'cart/addCartItem',
  async (itemData, { dispatch, rejectWithValue }) => {
    try {
      await addItemToCart(itemData);
      dispatch(loadCart());
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to add item to cart.'
      );
    }
  }
);

// Update a cart item.
export const editCartItem = createAsyncThunk<
  void,
  { cartItemId: string; itemData: UpdateCartItemInput },
  { rejectValue: string }
>(
  'cart/editCartItem',
  async ({ cartItemId, itemData }, { dispatch, rejectWithValue }) => {
    try {
      await updateCartItem(cartItemId, itemData);
      dispatch(loadCart());
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to update cart item.'
      );
    }
  }
);

// Remove an item from the cart.
export const deleteCartItem = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>(
  'cart/deleteCartItem',
  async (cartItemId, { dispatch, rejectWithValue }) => {
    try {
      await removeCartItem(cartItemId);
      dispatch(loadCart());
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to remove cart item.'
      );
    }
  }
);

// Clear the entire cart.
export const emptyCart = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>(
  'cart/emptyCart',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await clearCart();
      dispatch(loadCart());
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Unable to clear shopping cart.'
      );
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    resetCart: (state) => {
      state.cart = null;
      state.error = null;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.cart = action.payload;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Unable to load shopping cart.';
      })
      .addCase(addCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addCartItem.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Unable to add item to cart.';
      })
      .addCase(editCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(editCartItem.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(editCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Unable to update cart item.';
      })
      .addCase(deleteCartItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteCartItem.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(deleteCartItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Unable to remove cart item.';
      })
      .addCase(emptyCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(emptyCart.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(emptyCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Unable to clear shopping cart.';
      });
  },
});

export const { clearCartError, resetCart } = cartSlice.actions;

export const selectCartItemCount = (state: RootState): number =>
  state.cart.cart?.items.reduce(
    (total, item) => total + item.quantity,
    0
  ) ?? 0;

export default cartSlice.reducer;