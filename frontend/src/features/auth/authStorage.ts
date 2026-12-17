
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import type { AuthUser } from './authTypes';

const SESSION_KEY = 'amora_auth_session';

interface AuthSession {
  token: string;
  user: AuthUser;
}

export const saveSession = async (
  session: AuthSession
): Promise<void> => {
  const value = JSON.stringify(session);

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SESSION_KEY, value);
    }
    return;
  }

  await SecureStore.setItemAsync(SESSION_KEY, value);
};

export const getSession = async (): Promise<AuthSession | null> => {
  let value: string | null;

  if (Platform.OS === 'web') {
    value =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(SESSION_KEY)
        : null;
  } else {
    value = await SecureStore.getItemAsync(SESSION_KEY);
  }

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as AuthSession;
  } catch {
    await removeSession();
    return null;
  }
};

export const removeSession = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SESSION_KEY);
    }
    return;
  }

  await SecureStore.deleteItemAsync(SESSION_KEY);
};