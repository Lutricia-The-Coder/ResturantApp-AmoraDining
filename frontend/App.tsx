
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { store } from './src/store/store';
import { restoreSession } from './src/features/auth/authSlice';
import RootNavigator from './src/navigation/RootNavigator';
import api from './src/services/api';

function AppContent() {
  useEffect(() => {
    const interceptor = api.interceptors.request.use((config) => {
      const token = store.getState().auth.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    });

    store.dispatch(restoreSession());

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}