
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  View,
} from 'react-native';
import { Provider } from 'react-redux';
import {
  createNavigationContainerRef,
  NavigationContainer,
  type InitialState,
} from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { store } from './src/store/store';
import {
  fetchProfile,
  restoreSession,
} from './src/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from './src/store/hooks';
import {
  confirmPayment,
  loadOrders,
} from './src/features/orders/orderSlice';
import { loadCart } from './src/features/cart/cartSlice';
import { loadRestaurant } from './src/features/admin/adminSlice';
import type { RootStackParamList } from './src/navigation/RootNavigator';
import RootNavigator from './src/navigation/RootNavigator';
import api from './src/services/api';
import {
  clearNavigationState,
  loadNavigationState,
  saveNavigationState,
} from './src/utils/navigationStateStorage';

const PRIVATE_ROUTES = new Set([
  'Cart',
  'Checkout',
  'OrderHistory',
  'Profile',
  'AdminDashboard',
  'AdminRestaurant',
  'AdminFood',
]);

const ADMIN_ROUTES = new Set([
  'AdminDashboard',
  'AdminRestaurant',
  'AdminFood',
]);

const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

const getRouteNames = (state: InitialState): string[] => {
  const names: string[] = [];

  const visit = (navigationState: InitialState) => {
    for (const route of navigationState.routes ?? []) {
      names.push(route.name);
      if (route.state) {
        visit(route.state as InitialState);
      }
    }
  };

  visit(state);
  return names;
};

function AppContent() {
  const dispatch = useAppDispatch();

  const { isInitializing, isAuthenticated, user } = useAppSelector(
    (state) => state.auth
  );

  const processedReference = useRef<string | null>(null);
  const reportedNavigationError = useRef(false);
  const profileRefreshStarted = useRef(false);
  const pendingOrderHistoryNavigation = useRef(false);
  const [profileReady, setProfileReady] = useState(false);
  const [navigationState, setNavigationState] = useState<
    InitialState | undefined
  >();
  const [navigationStateLoaded, setNavigationStateLoaded] = useState(false);

  const navigateToOrderHistory = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate('OrderHistory');
    } else {
      pendingOrderHistoryNavigation.current = true;
    }
  };

  useEffect(() => {
    const interceptor = api.interceptors.request.use((config) => {
      const token = store.getState().auth.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    });

    dispatch(restoreSession());
    dispatch(loadRestaurant());

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [dispatch]);

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (!isAuthenticated) {
      profileRefreshStarted.current = false;
      setProfileReady(true);
      return;
    }

    if (profileRefreshStarted.current) {
      return;
    }

    profileRefreshStarted.current = true;
    setProfileReady(false);
    void dispatch(fetchProfile()).finally(() => setProfileReady(true));
  }, [dispatch, isInitializing, isAuthenticated]);

  useEffect(() => {
    if (isInitializing || !profileReady || navigationStateLoaded) {
      return;
    }

    let active = true;

    const restoreNavigationState = async () => {
      try {
        const savedState = await loadNavigationState();
        if (!active) {
          return;
        }

        if (savedState) {
          const routeNames = getRouteNames(savedState);
          const hasUnauthenticatedPrivateRoute =
            !isAuthenticated &&
            routeNames.some((routeName) => PRIVATE_ROUTES.has(routeName));
          const hasUnauthorizedAdminRoute =
            user?.role !== 'admin' &&
            routeNames.some((routeName) => ADMIN_ROUTES.has(routeName));

          if (hasUnauthenticatedPrivateRoute || hasUnauthorizedAdminRoute) {
            await clearNavigationState();
          } else {
            setNavigationState(savedState);
          }
        }
      } catch {
        try {
          await clearNavigationState();
        } catch {
          if (!reportedNavigationError.current) {
            reportedNavigationError.current = true;
            Alert.alert(
              'Navigation restore failed',
              'Saved screen state could not be restored or cleared.'
            );
          }
        }

        if (!reportedNavigationError.current) {
          reportedNavigationError.current = true;
          Alert.alert(
            'Navigation restore failed',
            'Your last screen could not be restored. The app will open the menu.'
          );
        }
      } finally {
        if (active) {
          setNavigationStateLoaded(true);
        }
      }
    };

    void restoreNavigationState();
    return () => {
      active = false;
    };
  }, [
    isInitializing,
    isAuthenticated,
    navigationStateLoaded,
    profileReady,
    user?.role,
  ]);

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

        const title =
          result.paymentStatus === 'cancelled'
            ? 'Payment cancelled'
            : result.success
              ? 'Payment successful'
              : 'Payment unsuccessful';

        Alert.alert(title, result.message);

        dispatch(loadOrders());
        dispatch(loadCart());
        navigateToOrderHistory();
      } catch {
        Alert.alert(
          'Payment verification failed',
          'We could not verify your payment. Please check your order history.'
        );
        dispatch(loadOrders());
        navigateToOrderHistory();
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

  if (isInitializing || !navigationStateLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C54812" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <NavigationContainer
          ref={navigationRef}
          initialState={navigationState}
          onReady={() => {
            if (pendingOrderHistoryNavigation.current) {
              pendingOrderHistoryNavigation.current = false;
              navigationRef.navigate('OrderHistory');
            }
          }}
          onStateChange={(state) => {
            if (!state) {
              return;
            }

            void saveNavigationState(state).catch(() => {
              if (!reportedNavigationError.current) {
                reportedNavigationError.current = true;
                Alert.alert(
                  'Navigation save failed',
                  'The current screen could not be saved for your next visit.'
                );
              }
            });
          }}
        >
          <StatusBar style="auto" />
          <RootNavigator />
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBF9F6',
  },
});

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
