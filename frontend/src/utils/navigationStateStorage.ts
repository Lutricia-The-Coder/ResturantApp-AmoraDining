import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { InitialState, NavigationState } from '@react-navigation/native';

const NAVIGATION_STATE_KEY = 'amora_navigation_state';
let pendingSave = Promise.resolve();

export const loadNavigationState = async (): Promise<InitialState | undefined> => {
  let serializedState: string | null;

  if (Platform.OS === 'web') {
    serializedState =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(NAVIGATION_STATE_KEY)
        : null;
  } else {
    serializedState = await SecureStore.getItemAsync(NAVIGATION_STATE_KEY);
  }

  if (!serializedState) {
    return undefined;
  }

  return JSON.parse(serializedState) as InitialState;
};

export const saveNavigationState = async (
  state: NavigationState
): Promise<void> => {
  const compactState: InitialState = {
    index: state.index,
    routes: state.routes.map((route) => ({
      name: route.name,
      params: route.params,
      state: route.state
        ? {
            index: route.state.index,
            routes: route.state.routes.map((nestedRoute) => ({
              name: nestedRoute.name,
              params: nestedRoute.params,
            })),
          }
        : undefined,
    })),
  };
  const serializedState = JSON.stringify(compactState);
  const save = pendingSave.then(async () => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(NAVIGATION_STATE_KEY, serializedState);
      }
      return;
    }

    await SecureStore.setItemAsync(NAVIGATION_STATE_KEY, serializedState);
  });
  pendingSave = save.catch(() => undefined);
  await save;
};

export const clearNavigationState = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(NAVIGATION_STATE_KEY);
    }
    return;
  }

  await SecureStore.deleteItemAsync(NAVIGATION_STATE_KEY);
};
