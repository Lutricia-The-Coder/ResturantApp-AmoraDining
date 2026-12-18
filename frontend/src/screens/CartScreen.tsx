
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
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
import {
  fetchFoodCustomizations,
  fetchOptionalIngredients,
} from '../features/menu/menuService';
type CartScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Cart'
>;

export default function CartScreen({ navigation }: CartScreenProps) {
  const dispatch = useAppDispatch();
const [customizationLabels, setCustomizationLabels] = useState<
  Record<string, string[]>
>({});
  const { cart, isLoading, error } = useAppSelector(
    (state) => state.cart
  );

  useEffect(() => {
    dispatch(loadCart());
  }, [dispatch]);

  useEffect(() => {
  if (!cart?.items.length) {
    setCustomizationLabels({});
    return;
  }

  const loadCustomizationLabels = async () => {
    const labels: Record<string, string[]> = {};

    await Promise.all(
      cart.items.map(async (item) => {
        const optionIds = item.customizations?.optionIds;
        const removedIngredientIds =
          item.customizations?.removedIngredientIds;

        const selectedOptionIds = Array.isArray(optionIds)
          ? optionIds.filter(
              (id): id is string => typeof id === 'string'
            )
          : [];

        const removedIds = Array.isArray(removedIngredientIds)
          ? removedIngredientIds.filter(
              (id): id is string => typeof id === 'string'
            )
          : [];

        try {
          const [options, ingredients] = await Promise.all([
            fetchFoodCustomizations(item.food_item_id),
            fetchOptionalIngredients(item.food_item_id),
          ]);

          const selectedOptions = options
            .filter((option) => selectedOptionIds.includes(option.id))
            .map(
              (option) =>
                `${option.option_type}: ${option.name} (+R${Number(
                  option.additional_price
                ).toFixed(2)})`
            );

          const removedIngredients = ingredients
            .filter((ingredient) => removedIds.includes(ingredient.id))
            .map((ingredient) => `Removed: ${ingredient.name}`);

          labels[item.id] = [
            ...selectedOptions,
            ...removedIngredients,
          ];
        } catch (error) {
          console.error(
            'Could not load cart item customizations:',
            error
          );
        }
      })
    );

    setCustomizationLabels(labels);
  };

  loadCustomizationLabels();
}, [cart]);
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
    const removeItem = async () => {
      const result = await dispatch(deleteCartItem(itemId));
      if (deleteCartItem.fulfilled.match(result)) {
        Alert.alert('Success', 'Cart item removed successfully.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to remove this item?')) {
        void removeItem();
      }
      return;
    }

    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => void removeItem() },
      ]
    );
  };

  const handleClearCart = () => {
    const clearCart = async () => {
      const result = await dispatch(emptyCart());
      if (emptyCart.fulfilled.match(result)) {
        Alert.alert('Success', 'Cart cleared successfully.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to clear the entire cart?')) {
        void clearCart();
      }
      return;
    }

    Alert.alert(
      'Clear Cart',
      'Are you sure you want to clear the entire cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Cart', style: 'destructive', onPress: () => void clearCart() },
      ]
    );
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
{customizationLabels[item.id]?.length > 0 && (
  <View style={styles.customizationDetails}>
    {customizationLabels[item.id].map((label, index) => (
      <Text
        key={`${item.id}-customization-${index}`}
        style={styles.customizationText}
      >
        {label}
      </Text>
    ))}
  </View>
)}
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
        <Pressable
          onPress={() => {
            const optionIds = item.customizations?.optionIds;
            const removedIds = item.customizations?.removedIngredientIds;

            navigation.navigate('FoodDetails', {
              foodItemId: item.food_item_id,
              cartItemId: item.id,
              quantity: item.quantity,
              selectedOptionIds: Array.isArray(optionIds)
                ? optionIds.filter(
                    (id): id is string => typeof id === 'string'
                  )
                : [],
              removedIngredientIds: Array.isArray(removedIds)
                ? removedIds.filter(
                    (id): id is string => typeof id === 'string'
                  )
                : [],
            });
          }}
        >
          <Text style={styles.editButton}>Edit Customizations</Text>
        </Pressable>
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
customizationDetails: {
  marginTop: 8,
  marginBottom: 4,
},
customizationText: {
  fontSize: 13,
  color: '#6D5148',
  marginBottom: 3,
},
  editButton: {
    color: '#153D30',
    marginTop: 10,
    fontWeight: 'bold',
  },
});