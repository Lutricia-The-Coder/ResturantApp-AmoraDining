
import { useEffect, useState } from 'react';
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
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  loadFoodItemById,
  clearSelectedFoodItem,
} from '../features/menu/menuSlice';
import {
  fetchFoodCustomizations,
  fetchOptionalIngredients,
} from '../features/menu/menuService';
import type {
  FoodCustomizationOption,
  OptionalIngredient,
} from '../features/menu/menuTypes';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { addCartItem ,editCartItem,} from '../features/cart/cartSlice';
import ScreenHeader from '../components/ScreenHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'FoodDetails'>;

export default function FoodDetailsScreen({ route, navigation }: Props) {
  const dispatch = useAppDispatch();
 const {
  foodItemId,
  cartItemId,
  quantity: initialQuantity,
  selectedOptionIds: initialSelectedOptionIds,
  removedIngredientIds: initialRemovedIngredientIds,
} = route.params;

const isEditing = Boolean(cartItemId);

  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { selectedFoodItem, isLoading, error } = useAppSelector(
    (state) => state.menu
  );

  const [options, setOptions] = useState<FoodCustomizationOption[]>([]);
  const [optionalIngredients, setOptionalIngredients] = useState<
    OptionalIngredient[]
  >([]);

 const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>(
  initialSelectedOptionIds ?? []
);

const [removedIngredientIds, setRemovedIngredientIds] = useState<string[]>(
  initialRemovedIngredientIds ?? []
);

const [quantity, setQuantity] = useState(initialQuantity ?? 1);

  const [customizationLoading, setCustomizationLoading] = useState(true);
  const [customizationError, setCustomizationError] = useState<string | null>(
    null
  );

  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    dispatch(loadFoodItemById(foodItemId));

    return () => {
      dispatch(clearSelectedFoodItem());
    };
  }, [dispatch, foodItemId]);

  useEffect(() => {
    let isMounted = true;

    const loadCustomizations = async () => {
      setCustomizationLoading(true);
      setCustomizationError(null);
      setOptions([]);
      setOptionalIngredients([]);
      setSelectedOptionIds(initialSelectedOptionIds ?? []);
setRemovedIngredientIds(initialRemovedIngredientIds ?? []);
setQuantity(initialQuantity ?? 1);

      try {
        const [loadedOptions, loadedIngredients] = await Promise.all([
          fetchFoodCustomizations(foodItemId),
          fetchOptionalIngredients(foodItemId),
        ]);

        if (isMounted) {
          setOptions(loadedOptions);
          setOptionalIngredients(loadedIngredients);
        }
      } catch {
        if (isMounted) {
          setCustomizationError(
            'Unable to load food customization options.'
          );
        }
      } finally {
        if (isMounted) {
          setCustomizationLoading(false);
        }
      }
    };

    loadCustomizations();

    return () => {
      isMounted = false;
    };
}, [
  foodItemId,
  initialSelectedOptionIds,
  initialRemovedIngredientIds,
  initialQuantity,
]);

  const toggleOption = (optionId: string) => {
    setSelectedOptionIds((currentIds) =>
      currentIds.includes(optionId)
        ? currentIds.filter((id) => id !== optionId)
        : [...currentIds, optionId]
    );
  };

  const toggleRemovedIngredient = (ingredientId: string) => {
    setRemovedIngredientIds((currentIds) =>
      currentIds.includes(ingredientId)
        ? currentIds.filter((id) => id !== ingredientId)
        : [...currentIds, ingredientId]
    );
  };

  const selectedOptionsPrice = options
    .filter((option) => selectedOptionIds.includes(option.id))
    .reduce(
      (total, option) => total + Number(option.additional_price),
      0
    );

  const unitPrice =
    Number(selectedFoodItem?.price ?? 0) + selectedOptionsPrice;

  const totalPrice = unitPrice * quantity;

const handleAddToCart = async () => {
  if (!isAuthenticated) {
    navigation.navigate('Auth');
    return;
  }

  setAddingToCart(true);

  try {
    const itemData = {
      quantity,
      customizations: {
        optionIds: selectedOptionIds,
        removedIngredientIds,
      },
    };

    if (cartItemId) {
      await dispatch(
        editCartItem({
          cartItemId,
          itemData,
        })
      ).unwrap();

      Alert.alert('Success', 'Cart item updated successfully.');
      navigation.goBack();
    } else {
      await dispatch(
        addCartItem({
          food_item_id: foodItemId,
          ...itemData,
        })
      ).unwrap();

      Alert.alert('Success', 'Item added to your cart.');
    }
  } catch {
    Alert.alert(
      'Error',
      isEditing
        ? 'Unable to update cart item.'
        : 'Unable to add item to your cart.'
    );
  } finally {
    setAddingToCart(false);
  }
};

  if (isLoading || !selectedFoodItem) {
    if (error) {
      return (
        <View style={styles.screen}>
          <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} />
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.screen}>
        <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#C54812" />
        </View>
      </View>
    );
  }

  const renderOptionGroup = (
    title: string,
    optionType: 'side' | 'drink' | 'extra'
  ) => {
    const groupOptions = options.filter(
      (option) => option.option_type === optionType
    );

    if (groupOptions.length === 0) {
      return null;
    }

    return (
      <View>
        <Text style={styles.sectionHeading}>{title}</Text>

        {groupOptions.map((option) => {
          const isSelected = selectedOptionIds.includes(option.id);

          return (
            <Pressable
              key={option.id}
              style={[
                styles.selectionRow,
                isSelected && styles.selectedRow,
              ]}
              onPress={() => toggleOption(option.id)}
            >
              <View style={styles.selectionTextContainer}>
                <Text style={styles.selectionName}>{option.name}</Text>
                {option.description ? (
                  <Text style={styles.selectionDescription}>
                    {option.description}
                  </Text>
                ) : null}
              </View>

              <Text style={styles.optionPrice}>
                +R{Number(option.additional_price).toFixed(2)}
              </Text>

              <Text style={styles.selectionIndicator}>
                {isSelected ? 'Selected' : 'Select'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} />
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

        <Text style={styles.sectionHeading}>Customize Your Meal</Text>

        {customizationLoading ? (
          <ActivityIndicator color="#C54812" />
        ) : customizationError ? (
          <Text style={styles.errorText}>{customizationError}</Text>
        ) : (
          <>
            {options.length === 0 && optionalIngredients.length === 0 && (
              <Text style={styles.customizationEmptyText}>
                No customization options are configured for this item yet.
              </Text>
            )}
            {renderOptionGroup('Sides', 'side')}
            {renderOptionGroup('Drinks', 'drink')}
            {renderOptionGroup('Extras', 'extra')}

            {optionalIngredients.length > 0 && (
              <>
                <Text style={styles.sectionHeading}>
                  Remove Optional Ingredients
                </Text>

                {optionalIngredients.map((ingredient) => {
                  const isRemoved = removedIngredientIds.includes(
                    ingredient.id
                  );

                  return (
                    <Pressable
                      key={ingredient.id}
                      style={[
                        styles.selectionRow,
                        isRemoved && styles.selectedRow,
                      ]}
                      onPress={() =>
                        toggleRemovedIngredient(ingredient.id)
                      }
                    >
                      <Text style={styles.selectionName}>
                        {ingredient.name}
                      </Text>

                      <Text style={styles.selectionIndicator}>
                        {isRemoved ? 'Will be removed' : 'Keep ingredient'}
                      </Text>
                    </Pressable>
                  );
                })}
              </>
            )}
          </>
        )}

        <Text style={styles.sectionHeading}>Quantity</Text>

        <View style={styles.quantityContainer}>
          <Pressable
            style={styles.quantityButton}
            onPress={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity <= 1}
            accessibilityRole="button"
            accessibilityLabel="Decrease quantity"
          >
            <Feather name="minus" size={18} color="#FFFFFF" />
          </Pressable>

          <Text style={styles.quantityText}>{quantity}</Text>

          <Pressable
            style={styles.quantityButton}
            onPress={() => setQuantity((current) => current + 1)}
            accessibilityRole="button"
            accessibilityLabel="Increase quantity"
          >
            <Feather name="plus" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>
            R{totalPrice.toFixed(2)}
          </Text>
        </View>

        <Pressable
          style={[
            styles.addToCartButton,
            (addingToCart || customizationLoading || !!customizationError) &&
              styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={
            addingToCart || customizationLoading || !!customizationError
          }
        >
          <Text style={styles.addToCartButtonText}>
  {addingToCart
    ? isEditing
      ? 'Updating Cart...'
      : 'Adding to Cart...'
    : isEditing
      ? 'Update Cart'
      : 'Add to Cart'}
</Text>
        </Pressable>
      </View>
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
    backgroundColor: '#EEE8E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#251A16',
    fontSize: 22,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  foodName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#251A16',
  },
  foodPrice: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#C54812',
    marginTop: 10,
    marginBottom: 25,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#251A16',
    marginTop: 20,
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666666',
    lineHeight: 24,
  },
  customizationEmptyText: {
    fontSize: 14,
    color: '#777777',
    marginBottom: 12,
  },
  selectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    borderColor: '#E6DED7',
    borderRadius: 10,
    marginBottom: 10,
    gap: 10,
  },
  selectedRow: {
    borderColor: '#C54812',
    backgroundColor: '#FFF0E8',
  },
  selectionTextContainer: {
    flex: 1,
  },
  selectionName: {
    fontSize: 15,
    color: '#333333',
    fontWeight: '600',
  },
  selectionDescription: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },
  optionPrice: {
    color: '#C54812',
    fontWeight: '600',
  },
  selectionIndicator: {
    color: '#C54812',
    fontSize: 12,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 5,
  },
  quantityButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#C54812',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 18,
    color: '#333333',
    fontWeight: 'bold',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 25,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E6DED7',
  },
  totalLabel: {
    fontSize: 18,
    color: '#333333',
    fontWeight: 'bold',
  },
  totalPrice: {
    fontSize: 22,
    color: '#C54812',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#B00020',
    textAlign: 'center',
  },
  addToCartButton: {
    backgroundColor: '#C54812',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  addToCartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});