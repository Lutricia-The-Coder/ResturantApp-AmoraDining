import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Order, CheckoutInput, CheckoutResponse } from './orderTypes';
import {
  createCheckout,
  verifyPayment,
  fetchOrders,
} from './orderService';

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  checkout: CheckoutResponse['order'] | null;
  paymentMessage: string | null;
}

const initialState: OrdersState = {
  orders: [],
  isLoading: false,
  error: null,
  checkout: null,
  paymentMessage: null,
};

export const startCheckout = createAsyncThunk(
  'orders/checkout',
  async (checkoutData: CheckoutInput) => {
    return await createCheckout(checkoutData);
  }
);

export const confirmPayment = createAsyncThunk(
  'orders/verifyPayment',
  async (reference: string) => {
    return await verifyPayment(reference);
  }
);

export const loadOrders = createAsyncThunk(
  'orders/loadOrders',
  async () => {
    return await fetchOrders();
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCheckout: (state) => {
      state.checkout = null;
      state.error = null;
      state.paymentMessage = null;
    },
    clearOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startCheckout.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(startCheckout.fulfilled, (state, action) => {
        state.isLoading = false;
        state.checkout = action.payload.order;
      })
      .addCase(startCheckout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Unable to start checkout.';
      })
      .addCase(confirmPayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.paymentMessage = action.payload.message;
        state.error = action.payload.success
          ? null
          : action.payload.message;
      })
      .addCase(confirmPayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Unable to verify payment.';
      })
      .addCase(loadOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
      })
      .addCase(loadOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Unable to load orders.';
      });
  },
});

export const { clearCheckout, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;