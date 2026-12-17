
import api from '../../services/api';
import {
  RegisterInput,
  LoginInput,
  AuthResponse,
} from './authTypes';

export const registerUser = async (
  userData: RegisterInput
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    '/auth/register',
    userData
  );

  return response.data;
};

export const loginUser = async (
  userData: LoginInput
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    '/auth/login',
    userData
  );

  return response.data;
};
