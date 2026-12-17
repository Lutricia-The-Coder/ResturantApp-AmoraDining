
import { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  loadFoodItemById,
  clearSelectedFoodItem,
} from '../features/menu/menuSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { addCartItem } from '../features/cart/cartSlice';

type Props = NativeStackScreenProps<RootStackParamList, 'FoodDetails'>;

export default function FoodDetailsScreen({ route, navigation }: Props) {
  const dispatch = useAppDispatch();
  const { foodItemId } = route.params;
const { isAuthenticated } = useAppSelector(
  (state) => state.auth
);
  const { selectedFoodItem, isLoading, error } = useAppSelector(
    (state) => state.menu
  );

  useEffect(() => {
    dispatch(loadFoodItemById(foodItemId));

    return () => {
      dispatch(clearSelectedFoodItem());
    };
  }, [dispatch, foodItemId]);

  const handleAddToCart = async () => {
  if (!isAuthenticated) {
    navigation.navigate('Auth');
    return;
  }

  try {
    await dispatch(
      addCartItem({
        food_item_id: foodItemId,
        quantity: 1,
      })
    ).unwrap();

    Alert.alert('Success', 'Item added to your cart.');
  } catch {
    Alert.alert('Error', 'Unable to add item to your cart.');
  }
};

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#153D30" />
      </View>
    );
  }

  if (error || !selectedFoodItem) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          {error || 'Food item could not be found.'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {selectedFoodItem.image_url ? (
        <Image
          source={{ uri: selectedFoodItem.image_url }}
          style={styles.foodImage}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>Amora Dining</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.foodName}>{selectedFoodItem.name}</Text>

        <Text style={styles.foodPrice}>
          R{Number(selectedFoodItem.price).toFixed(2)}
        </Text>

        <Text style={styles.sectionHeading}>Description</Text>
        <Text style={styles.description}>
          {selectedFoodItem.description || 'No description available.'}
        </Text>

        <Text style={styles.sectionHeading}>Ingredients</Text>
        <Text style={styles.description}>
            
          {selectedFoodItem.ingredients || 'No ingredients listed.'}
        </Text>
        <Pressable
  style={styles.addToCartButton}
  onPress={handleAddToCart}
>
  <Text style={styles.addToCartButtonText}>Add to Cart</Text>
</Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  foodImage: {
    width: '100%',
    height: 260,
  },
  imagePlaceholder: {
    height: 260,
    backgroundColor: '#E5EBE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#153D30',
    fontSize: 22,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  foodName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#153D30',
  },
  foodPrice: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#153D30',
    marginTop: 10,
    marginBottom: 25,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#153D30',
    marginTop: 15,
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
  },
  errorText: {
    color: '#B00020',
    textAlign: 'center',
  },
  addToCartButton: {
  backgroundColor: '#153D30',
  padding: 16,
  borderRadius: 10,
  alignItems: 'center',
  marginTop: 30,
},
addToCartButtonText: {
  color: '#FFFFFF',
  fontSize: 16,
  fontWeight: 'bold',
},
});
