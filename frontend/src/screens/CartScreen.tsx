
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  loadCart,
  editCartItem,
  deleteCartItem,
  emptyCart,
} from '../features/cart/cartSlice';
import type { CartItem } from '../features/cart/cartTypes';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type CartScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Cart'
>;

export default function CartScreen({ navigation }: CartScreenProps) {
  const dispatch = useAppDispatch();

  const { cart, isLoading, error } = useAppSelector(
    (state) => state.cart
  );

  useEffect(() => {
    dispatch(loadCart());
  }, [dispatch]);

  const handleQuantityChange = (item: CartItem, change: number) => {
    const newQuantity = item.quantity + change;

    if (newQuantity < 1) {
      return;
    }

    dispatch(
      editCartItem({
        cartItemId: item.id,
        itemData: { quantity: newQuantity },
      })
    );
  };

  const handleRemoveItem = (itemId: string) => {
    dispatch(deleteCartItem(itemId));
  };

  const handleClearCart = () => {
    dispatch(emptyCart());
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={styles.foodImage}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>No image</Text>
        </View>
      )}

      <View style={styles.itemDetails}>
        <Text style={styles.foodName}>{item.food_name}</Text>

        <Text style={styles.price}>
          R{Number(item.unit_price).toFixed(2)}
        </Text>

        <View style={styles.quantityRow}>
          <Pressable
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item, -1)}
          >
            <Text style={styles.quantityButtonText}>−</Text>
          </Pressable>

          <Text style={styles.quantity}>{item.quantity}</Text>

          <Pressable
            style={styles.quantityButton}
            onPress={() => handleQuantityChange(item, 1)}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </Pressable>
        </View>

        <Text style={styles.subtotal}>
          Subtotal: R{Number(item.subtotal).toFixed(2)}
        </Text>

        <Pressable onPress={() => handleRemoveItem(item.id)}>
          <Text style={styles.removeButton}>Remove item</Text>
        </Pressable>
      </View>
    </View>
  );

  if (isLoading && !cart) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#7B3F35" />
        <Text>Loading your cart...</Text>
      </View>
    );
  }

  if (error && !cart) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Cart</Text>

      {!cart || cart.items.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cart.items}
            keyExtractor={(item) => item.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
          />

          <View style={styles.summary}>
            <Text style={styles.total}>
              Total: R{Number(cart.total_amount).toFixed(2)}
            </Text>

            <Pressable
              style={styles.clearButton}
              onPress={handleClearCart}
            >
              <Text style={styles.clearButtonText}>Clear Cart</Text>
            </Pressable>
            <Pressable
  style={styles.checkoutButton}
  onPress={() => navigation.navigate('Checkout')}
>
  <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
</Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9F5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#40251F',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
  },
  foodImage: {
    width: 100,
    height: 110,
    borderRadius: 8,
  },
  imagePlaceholder: {
    width: 100,
    height: 110,
    borderRadius: 8,
    backgroundColor: '#EADFD8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#6D5148',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 14,
  },
  foodName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#40251F',
  },
  price: {
    fontSize: 14,
    color: '#7B3F35',
    marginTop: 5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  quantityButton: {
    width: 30,
    height: 30,
    backgroundColor: '#EADFD8',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    color: '#40251F',
  },
  quantity: {
    marginHorizontal: 14,
    fontSize: 16,
    fontWeight: 'bold',
  },
  subtotal: {
    marginTop: 8,
    fontWeight: '600',
    color: '#40251F',
  },
  removeButton: {
    color: '#B33A3A',
    marginTop: 8,
    fontWeight: '600',
  },
  summary: {
    borderTopWidth: 1,
    borderTopColor: '#EADFD8',
    paddingTop: 16,
  },
  total: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#40251F',
    marginBottom: 14,
  },
  clearButton: {
    backgroundColor: '#7B3F35',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#6D5148',
  },
  errorText: {
    color: '#B33A3A',
    textAlign: 'center',
  },
  checkoutButton: {
  backgroundColor: '#40251F',
  padding: 14,
  borderRadius: 8,
  alignItems: 'center',
  marginTop: 10,
},
checkoutButtonText: {
  color: '#FFFFFF',
  fontWeight: 'bold',
  fontSize: 16,
},
});