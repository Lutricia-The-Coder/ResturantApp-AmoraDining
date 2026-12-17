
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type {
  AuthState,
  RegisterInput,
  LoginInput,
} from './authTypes';

import { registerUser, loginUser } from './authService';
import {
  saveSession,
  getSession,
  removeSession,
} from './authStorage';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitializing: true,
};

export const register = createAsyncThunk(
  'auth/register',
  async (userData: RegisterInput, { rejectWithValue }) => {
    try {
      const response = await registerUser(userData);

      await saveSession({
        token: response.token,
        user: response.user,
      });

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Registration failed.'
      );
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (userData: LoginInput, { rejectWithValue }) => {
    try {
      const response = await loginUser(userData);

      await saveSession({
        token: response.token,
        user: response.user,
      });

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Login failed.'
      );
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async () => {
    return await getSession();
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    await removeSession();
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isInitializing = false;

        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isInitializing = false;
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError } = authSlice.actions;

export default authSlice.reducer;
