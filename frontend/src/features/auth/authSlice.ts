
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type {
  AuthState,
  RegisterInput,
  LoginInput,
} from './authTypes';

import { registerUser, loginUser } from './authService';
import {
  fetchProfile as fetchProfileService,
  updateProfile as updateProfileService,
} from './profileService';
import type {
  UpdateProfileInput,
} from './profileService';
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
  profileLoading: false,
  profileError: null,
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
export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchProfileService();
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load profile.'
      );
    }
  }
);
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (
    profileData: UpdateProfileInput,
    { rejectWithValue, getState }
  ) => {
    try {
      const response = await updateProfileService(profileData);

      const state = getState() as { auth: AuthState };
      const token = state.auth.token;

      if (!token) {
        return rejectWithValue('Your session has expired. Please log in again.');
      }

      await saveSession({
        token,
        user: response.user,
      });

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update profile.'
      );
    }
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
          .addCase(fetchProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.user = action.payload.user;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload as string;
      })

      .addCase(updateProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.user = action.payload.user;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload as string;
      })
  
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
