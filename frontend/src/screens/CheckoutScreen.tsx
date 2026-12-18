
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Linking,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { startCheckout } from '../features/orders/orderSlice';
import ScreenHeader from '../components/ScreenHeader';

export default function CheckoutScreen() {
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);
  const cart = useAppSelector((state) => state.cart.cart);
  const { isLoading, error } = useAppSelector((state) => state.orders);

  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.address || ''
  );

  const handleCheckout = async () => {
    if (!deliveryAddress.trim()) {
      Alert.alert('Delivery address required', 'Please enter your delivery address.');
      return;
    }

    if (!cart || cart.items.length === 0) {
      Alert.alert('Empty cart', 'Add items to your cart before checking out.');
      return;
    }

    const proceedToPayment = async () => {
      try {
        const result = await dispatch(
          startCheckout({
            delivery_address: deliveryAddress.trim(),
          })
        ).unwrap();

        Alert.alert('Success', 'Checkout started successfully.');
        await Linking.openURL(result.order.authorization_url);
      } catch (checkoutError) {
        Alert.alert(
          'Checkout failed',
          typeof checkoutError === 'string'
            ? checkoutError
            : 'Unable to start checkout. Please try again.'
        );
      }
    };

    const confirmationMessage =
      'Are you sure you want to proceed to payment for this order?';

    if (Platform.OS === 'web') {
      if (window.confirm(confirmationMessage)) {
        await proceedToPayment();
      }
      return;
    }

    Alert.alert(
      'Proceed to Payment',
      confirmationMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Proceed', onPress: () => void proceedToPayment() },
      ]
    );
  };

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.screen}>
        <ScreenHeader />
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader />
      <ScrollView style={styles.container}>
      <Text style={styles.title}>Checkout</Text>

      <Text style={styles.sectionTitle}>Delivery Address</Text>

      <TextInput
        style={styles.addressInput}
        value={deliveryAddress}
        onChangeText={setDeliveryAddress}
        placeholder="Enter your delivery address"
        multiline
        textAlignVertical="top"
      />

      <Text style={styles.sectionTitle}>Order Summary</Text>

      {cart.items.map((item) => (
        <View key={item.id} style={styles.orderItem}>
          <View style={styles.itemDetails}>
            <Text style={styles.foodName}>{item.food_name}</Text>
            <Text style={styles.quantity}>
              Quantity: {item.quantity}
            </Text>
          </View>

          <Text style={styles.itemPrice}>
            R{Number(item.subtotal).toFixed(2)}
          </Text>
        </View>
      ))}

      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.total}>
          R{Number(cart.total_amount).toFixed(2)}
        </Text>
      </View>

      <Text style={styles.paymentNote}>
        You will be redirected to Paystack to securely complete your payment.
      </Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Pressable
        style={[styles.checkoutButton, isLoading && styles.disabledButton]}
        onPress={handleCheckout}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.checkoutButtonText}>
            Proceed to Payment
          </Text>
        )}
      </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FBF9F6',
  },
  container: {
    flex: 1,
    backgroundColor: '#FBF9F6',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 12,
    marginTop: 16,
  },
  addressInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EADFD8',
    borderRadius: 8,
    padding: 14,
    minHeight: 90,
    fontSize: 15,
    color: '#251A16',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  itemDetails: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#251A16',
  },
  quantity: {
    fontSize: 14,
    color: '#6D5148',
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#C54812',
  },
  totalContainer: {
    borderTopWidth: 1,
    borderTopColor: '#EADFD8',
    paddingTop: 18,
    marginTop: 12,
  },
  totalLabel: {
    fontSize: 16,
    color: '#6D5148',
  },
  total: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#251A16',
    marginTop: 5,
  },
  paymentNote: {
    color: '#6D5148',
    lineHeight: 21,
    marginTop: 20,
    marginBottom: 16,
  },
  checkoutButton: {
    backgroundColor: '#C54812',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  errorText: {
    color: '#B33A3A',
    marginBottom: 12,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FBF9F6',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#6D5148',
  },
});
