
import api from '../../services/api';
import type { AuthUser } from './authTypes';

export interface UpdateProfileInput {
  name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  user: AuthUser & {
    card_brand: string | null;
    card_last_four: string | null;
    created_at: string;
  };
}

export const fetchProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>('/profile');

  return response.data;
};

export const updateProfile = async (
  profileData: UpdateProfileInput
): Promise<ProfileResponse> => {
  const response = await api.put<ProfileResponse>(
    '/profile',
    profileData
  );

  return response.data;
};
