
import { useEffect, useRef } from 'react';
import {
  Alert,
  Linking,
} from 'react-native';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import { store } from './src/store/store';
import { restoreSession } from './src/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from './src/store/hooks';
import {
  confirmPayment,
  loadOrders,
} from './src/features/orders/orderSlice';
import { loadCart } from './src/features/cart/cartSlice';
import RootNavigator from './src/navigation/RootNavigator';
import api from './src/services/api';

function AppContent() {
  const dispatch = useAppDispatch();

  const { isInitializing, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const processedReference = useRef<string | null>(null);

  useEffect(() => {
    const interceptor = api.interceptors.request.use((config) => {
      const token = store.getState().auth.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    });

    dispatch(restoreSession());

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [dispatch]);

  useEffect(() => {
    if (isInitializing || !isAuthenticated) {
      return;
    }

    const handlePaymentReturn = async (url: string) => {
      const match =
        url.match(/[?&]reference=([^&]+)/) ||
        url.match(/[?&]trxref=([^&]+)/);

      if (!match) {
        return;
      }

      const reference = decodeURIComponent(match[1]);

      if (processedReference.current === reference) {
        return;
      }

      processedReference.current = reference;

      try {
        const result = await dispatch(
          confirmPayment(reference)
        ).unwrap();

        Alert.alert(
          result.success ? 'Payment successful' : 'Payment unsuccessful',
          result.message
        );

        dispatch(loadOrders());
        dispatch(loadCart());
      } catch {
        Alert.alert(
          'Payment verification failed',
          'We could not verify your payment. Please check your order history.'
        );
      }
    };

    Linking.getInitialURL()
      .then((url) => {
        if (url) {
          void handlePaymentReturn(url);
        }
      })
      .catch(() => {
        Alert.alert(
          'Payment verification',
          'Unable to read the payment return URL.'
        );
      });

    const subscription = Linking.addEventListener(
      'url',
      ({ url }) => {
        void handlePaymentReturn(url);
      }
    );

    return () => {
      subscription.remove();
    };
  }, [dispatch, isInitializing, isAuthenticated]);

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
