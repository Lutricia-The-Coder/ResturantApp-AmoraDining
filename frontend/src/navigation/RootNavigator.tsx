
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  View,
  StyleSheet,
} from 'react-native';

import { useAppSelector } from '../store/hooks';
import AuthNavigator from './AuthNavigator';
import MenuScreen from '../screens/MenuScreen';
import FoodDetailsScreen from '../screens/FoodDetailsScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type RootStackParamList = {
  Menu: undefined;
  Auth: undefined;
  FoodDetails: { foodItemId: string };
  Cart: undefined;
  Checkout: undefined;
  OrderHistory: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isInitializing } = useAppSelector(
    (state) => state.auth
  );

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#153D30" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="Menu"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen name="FoodDetails" component={FoodDetailsScreen} />

      {isAuthenticated && (
        <>
          <Stack.Screen name="Cart" component={CartScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen
  name="OrderHistory"
  component={OrderHistoryScreen}
/><Stack.Screen
  name="Profile"
  component={ProfileScreen}
/>
        </>
      )}

      {!isAuthenticated && (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});