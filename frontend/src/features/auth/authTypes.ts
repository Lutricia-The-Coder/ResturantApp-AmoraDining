
export interface RegisterInput {
  name: string;
  surname: string;
  email: string;
  password: string;
  contact_number: string;
  address: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
  role: 'customer' | 'admin';
  card_brand?: string | null;
  card_last_four?: string | null;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isInitializing: boolean;
  profileLoading: boolean;
profileError: string | null;
}
