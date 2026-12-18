
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  loadAdminCategories,
  loadAdminFoodItems,
  loadRestaurant,
  addAdminFoodItem,
  editAdminFoodItem,
  removeAdminFoodItem,
  addAdminFoodCategory,
} from '../features/admin/adminSlice';
import {
  createAdminFoodCustomization,
  createAdminOptionalIngredient,
} from '../features/admin/foodAdminService';
import {
  fetchFoodCustomizations,
  fetchOptionalIngredients,
} from '../features/menu/menuService';

import type {
  FoodCustomizationOption,
  FoodItem,
  OptionalIngredient,
} from '../features/menu/menuTypes';
import ScreenHeader from '../components/ScreenHeader';

export default function AdminFoodScreen() {
  const dispatch = useAppDispatch();

  const {
    foodItems,
    foodCategories,
    foodLoading,
    foodError,
    foodSaving,
    categoryError,
    categorySaving,
    restaurant,
  } = useAppSelector((state) => state.admin);

  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [customizationFoodId, setCustomizationFoodId] = useState<
    string | null
  >(null);
  const [customizationOptions, setCustomizationOptions] = useState<
    FoodCustomizationOption[]
  >([]);
  const [optionalIngredients, setOptionalIngredients] = useState<
    OptionalIngredient[]
  >([]);
  const [customizationLoading, setCustomizationLoading] = useState(false);
  const [customizationSaving, setCustomizationSaving] = useState(false);
  const [customizationError, setCustomizationError] = useState<string | null>(
    null
  );
  const [optionName, setOptionName] = useState('');
  const [optionDescription, setOptionDescription] = useState('');
  const [optionType, setOptionType] = useState<
    FoodCustomizationOption['option_type']
  >('side');
  const [optionPrice, setOptionPrice] = useState('0');
  const [optionalIngredientName, setOptionalIngredientName] = useState('');

  useEffect(() => {
    dispatch(loadAdminCategories());
    dispatch(loadAdminFoodItems());
    dispatch(loadRestaurant());
  }, [dispatch]);

  useEffect(() => {
    if (!customizationFoodId) {
      setCustomizationOptions([]);
      setOptionalIngredients([]);
      setCustomizationLoading(false);
      return;
    }

    let isCurrentRequest = true;
    setCustomizationLoading(true);
    setCustomizationError(null);
    setCustomizationOptions([]);
    setOptionalIngredients([]);

    Promise.all([
      fetchFoodCustomizations(customizationFoodId),
      fetchOptionalIngredients(customizationFoodId),
    ])
      .then(([options, ingredients]) => {
        if (isCurrentRequest) {
          setCustomizationOptions(options);
          setOptionalIngredients(ingredients);
        }
      })
      .catch((error: unknown) => {
        if (isCurrentRequest) {
          setCustomizationError(
            error instanceof Error
              ? error.message
              : 'Unable to load customizations for this food item.'
          );
        }
      })
      .finally(() => {
        if (isCurrentRequest) {
          setCustomizationLoading(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [customizationFoodId]);

  const resetForm = () => {
    setSelectedFoodId(null);
    setCategoryId('');
    setIsCategoryDropdownOpen(false);
    setName('');
    setDescription('');
    setIngredients('');
    setPrice('');
    setImageUrl('');
    setIsAvailable(true);
  };

  const handleEdit = (item: FoodItem) => {
    setSelectedFoodId(item.id);
    setCategoryId(item.category_id || '');
    setIsCategoryDropdownOpen(false);
    setName(item.name);
    setDescription(item.description || '');
    setIngredients(item.ingredients || '');
    setPrice(String(item.price));
    setImageUrl(item.image_url || '');
    setImagePreviewError(false);
    setIsAvailable(item.is_available);
  };

  const handleSave = async () => {
    if (!categoryId || !name.trim() || !description.trim()) {
      Alert.alert(
        'Validation',
        'Please select a category and enter the food name and description.'
      );
      return;
    }

    if (!price.trim() || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      Alert.alert('Validation', 'Enter a valid food price.');
      return;
    }

    if (
      imageUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(imageUrl.trim())
    ) {
      Alert.alert(
        'Invalid image URL',
        'Use a publicly accessible image URL beginning with http:// or https://.'
      );
      return;
    }

    const foodData = {
      category_id: categoryId,
      name: name.trim(),
      description: description.trim(),
      ingredients: ingredients.trim(),
      price: Number(price),
     image_url: imageUrl.trim() || undefined,
      is_available: isAvailable,
    };

    const saveFoodItem = async () => {
      if (selectedFoodId) {
        const result = await dispatch(
          editAdminFoodItem({
            foodItemId: selectedFoodId,
            foodItemData: foodData,
          })
        );

        if (editAdminFoodItem.fulfilled.match(result)) {
          Alert.alert('Success', 'Food item updated successfully.');
          resetForm();
        }
      } else {
        if (!restaurant?.id) {
          Alert.alert(
            'Restaurant unavailable',
            'Restaurant information could not be loaded. Please try again.'
          );
          return;
        }

        const result = await dispatch(
          addAdminFoodItem({
            restaurant_id: restaurant.id,
            ...foodData,
          })
        );

        if (addAdminFoodItem.fulfilled.match(result)) {
          Alert.alert('Success', 'Food item added successfully.');
          resetForm();
        }
      }
    };

    const confirmationMessage = selectedFoodId
      ? 'Are you sure you want to update this food item?'
      : 'Are you sure you want to add this food item?';

    if (Platform.OS === 'web') {
      if (window.confirm(confirmationMessage)) {
        await saveFoodItem();
      }
      return;
    }

    Alert.alert(
      selectedFoodId ? 'Update Food Item' : 'Add Food Item',
      confirmationMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: selectedFoodId ? 'Update' : 'Add', onPress: () => void saveFoodItem() },
      ]
    );
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Validation', 'Enter a category name.');
      return;
    }

    if (!restaurant?.id) {
      Alert.alert(
        'Restaurant unavailable',
        'Restaurant information could not be loaded. Please try again.'
      );
      return;
    }

    const createCategory = async () => {
      const result = await dispatch(
        addAdminFoodCategory({
          restaurant_id: restaurant.id,
          name: newCategoryName.trim(),
          description: newCategoryDescription.trim() || undefined,
        })
      );

      if (addAdminFoodCategory.fulfilled.match(result)) {
        setCategoryId(result.payload.id);
        setIsCategoryDropdownOpen(false);
        setNewCategoryName('');
        setNewCategoryDescription('');
        Alert.alert('Success', 'Food category added successfully.');
      } else {
        Alert.alert(
          'Unable to add category',
          result.error.message || 'Please try again.'
        );
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to add this category?')) {
        await createCategory();
      }
      return;
    }

    Alert.alert(
      'Add Category',
      'Are you sure you want to add this category?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add', onPress: () => void createCategory() },
      ]
    );
  };

  const handleDelete = async (foodItemId: string) => {
  const deleteItem = async () => {
    const result = await dispatch(removeAdminFoodItem(foodItemId));

    if (removeAdminFoodItem.fulfilled.match(result)) {
      if (selectedFoodId === foodItemId) {
        resetForm();
      }
      if (customizationFoodId === foodItemId) {
        setCustomizationFoodId(null);
      }

      Alert.alert('Success', 'Food item deleted successfully.');
    }
    };
  if (Platform.OS === 'web') {
    if (window.confirm('Are you sure you want to delete this food item?')) {
      await deleteItem();
    }
    return;
  }

  Alert.alert(
    'Delete Food Item',
    'Are you sure you want to delete this food item?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void deleteItem();
        },
      },
    ]
  );
};

  const handleAddCustomization = async () => {
    if (!customizationFoodId) return;

    const parsedPrice = Number(optionPrice);
    if (
      !optionName.trim() ||
      !optionPrice.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      Alert.alert(
        'Validation',
        'Enter an option name and a valid non-negative additional price.'
      );
      return;
    }

    setCustomizationSaving(true);
    setCustomizationError(null);
    try {
      const option = await createAdminFoodCustomization({
        food_item_id: customizationFoodId,
        name: optionName.trim(),
        description: optionDescription.trim() || undefined,
        option_type: optionType,
        additional_price: parsedPrice,
      });
      setCustomizationOptions((currentOptions) => [...currentOptions, option]);
      setOptionName('');
      setOptionDescription('');
      setOptionPrice('0');
      Alert.alert('Success', 'Customization option added successfully.');
    } catch (error) {
      setCustomizationError(
        error instanceof Error
          ? error.message
          : 'Unable to add customization option.'
      );
    } finally {
      setCustomizationSaving(false);
    }
  };

  const handleAddOptionalIngredient = async () => {
    if (!customizationFoodId) return;

    if (!optionalIngredientName.trim()) {
      Alert.alert('Validation', 'Enter an optional ingredient name.');
      return;
    }

    setCustomizationSaving(true);
    setCustomizationError(null);
    try {
      const ingredient = await createAdminOptionalIngredient({
        food_item_id: customizationFoodId,
        name: optionalIngredientName.trim(),
      });
      setOptionalIngredients((currentIngredients) => [
        ...currentIngredients,
        ingredient,
      ]);
      setOptionalIngredientName('');
      Alert.alert('Success', 'Optional ingredient added successfully.');
    } catch (error) {
      setCustomizationError(
        error instanceof Error
          ? error.message
          : 'Unable to add optional ingredient.'
      );
    } finally {
      setCustomizationSaving(false);
    }
  };

  const toggleCustomizationManager = (foodItemId: string) => {
    setCustomizationFoodId((currentFoodId) =>
      currentFoodId === foodItemId ? null : foodItemId
    );
    setCustomizationError(null);
    setOptionName('');
    setOptionDescription('');
    setOptionType('side');
    setOptionPrice('0');
    setOptionalIngredientName('');
  };


  return (
    <View style={styles.screen}>
      <ScreenHeader rightLabel="Admin" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
      <Text style={styles.heading}>Food Management</Text>
      <Text style={styles.subtitle}>
        Add, update and remove food items from your restaurant menu.
      </Text>

      <View style={styles.categoryForm}>
        <Text style={styles.formHeading}>Add Menu Category</Text>
        <TextInput
          style={styles.input}
          value={newCategoryName}
          onChangeText={setNewCategoryName}
          placeholder="Category name (e.g. Desserts)"
          autoCapitalize="words"
        />
        <TextInput
          style={[styles.input, styles.multiline, styles.categoryDescription]}
          value={newCategoryDescription}
          onChangeText={setNewCategoryDescription}
          placeholder="Description (optional)"
          multiline
        />
        {categoryError && (
          <Text style={styles.errorText}>{categoryError}</Text>
        )}
        <TouchableOpacity
          style={[styles.button, categorySaving && styles.disabledButton]}
          onPress={handleCreateCategory}
          disabled={categorySaving}
        >
          {categorySaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Add Category</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Text style={styles.formHeading}>
          {selectedFoodId ? 'Update Food Item' : 'Add New Food Item'}
        </Text>

        <Text style={styles.label}>Food Category</Text>

        <View style={styles.categoryPicker}>
          <TouchableOpacity
            style={styles.categoryPickerTrigger}
            onPress={() =>
              setIsCategoryDropdownOpen((isOpen) => !isOpen)
            }
            disabled={foodCategories.length === 0}
            accessibilityRole="button"
            accessibilityState={{ expanded: isCategoryDropdownOpen }}
          >
            <Text
              style={[
                styles.categoryPickerValue,
                !categoryId && styles.categoryPlaceholder,
              ]}
            >
              {foodCategories.find((category) => category.id === categoryId)
                ?.name ||
                (foodCategories.length > 0
                  ? 'Select a food category'
                  : 'No categories available')}
            </Text>
            <Feather
              name={isCategoryDropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color="#666666"
            />
          </TouchableOpacity>
          {isCategoryDropdownOpen && (
            <ScrollView
              style={styles.categoryPickerOptions}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              {foodCategories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryOption,
                    categoryId === category.id && styles.selectedCategory,
                  ]}
                  onPress={() => {
                    setCategoryId(category.id);
                    setIsCategoryDropdownOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: categoryId === category.id }}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      categoryId === category.id && styles.selectedCategoryText,
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <Text style={styles.label}>Food Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Food name"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder="Food description"
          multiline
        />

        <Text style={styles.label}>Ingredients</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={ingredients}
          onChangeText={setIngredients}
          placeholder="Food ingredients"
          multiline
        />

        <Text style={styles.label}>Price (R)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 129.99"
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Image URL (saved with this menu item)</Text>
        <TextInput
          style={styles.input}
          value={imageUrl}
          onChangeText={(value) => {
            setImageUrl(value);
            setImagePreviewError(false);
          }}
          placeholder="https://example.com/food-image.jpg"
          autoCapitalize="none"
          keyboardType="url"
        />
        {imageUrl.trim() && !imagePreviewError ? (
          <Image
            source={{ uri: imageUrl.trim() }}
            style={styles.imagePreview}
            resizeMode="cover"
            onError={() => setImagePreviewError(true)}
          />
        ) : null}
        {imagePreviewError ? (
          <Text style={styles.errorText}>
            Image preview unavailable. Check that the URL is public and points to an image.
          </Text>
        ) : null}

        {selectedFoodId && (
          <TouchableOpacity
            style={[
              styles.availabilityButton,
              isAvailable
                ? styles.availableButton
                : styles.unavailableButton,
            ]}
            onPress={() => setIsAvailable(!isAvailable)}
          >
            <Text style={styles.availabilityText}>
              {isAvailable ? 'Available' : 'Unavailable'}
            </Text>
          </TouchableOpacity>
        )}

        {foodError && <Text style={styles.errorText}>{foodError}</Text>}

        <TouchableOpacity
          style={[styles.button, foodSaving && styles.disabledButton]}
          onPress={handleSave}
          disabled={foodSaving}
        >
          {foodSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {selectedFoodId ? 'Update Food Item' : 'Add Food Item'}
            </Text>
          )}
        </TouchableOpacity>

        {selectedFoodId && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={resetForm}
          >
            <Text style={styles.cancelButtonText}>Cancel Editing</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.listHeading}>Existing Food Items</Text>

      {foodItems.length === 0 ? (
        <Text style={styles.emptyText}>No food items found.</Text>
      ) : (
        foodItems.map((item) => (
          <View key={item.id}>
            <View style={styles.foodCard}>
              {item.image_url ? (
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.foodCardImage}
                  resizeMode="cover"
                />
              ) : null}
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.foodStatus}>
                Category: {foodCategories.find((category) => category.id === item.category_id)?.name || 'Uncategorized'}
              </Text>
              <Text style={styles.foodDescription}>
                {item.description || 'No description available.'}
              </Text>
              <Text style={styles.foodPrice}>
                R{Number(item.price).toFixed(2)}
              </Text>
              <Text style={styles.foodStatus}>
                {item.is_available ? 'Available' : 'Unavailable'}
              </Text>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={styles.actionText}>Delete</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.manageCustomizationButton,
                  customizationSaving && styles.disabledButton,
                ]}
                onPress={() => toggleCustomizationManager(item.id)}
                disabled={customizationSaving}
                accessibilityRole="button"
                accessibilityState={{
                  expanded: customizationFoodId === item.id,
                  disabled: customizationSaving,
                }}
              >
                <Text style={styles.manageCustomizationText}>
                  {customizationFoodId === item.id
                    ? 'Close Customizations'
                    : 'Manage Customizations'}
                </Text>
              </TouchableOpacity>
            </View>

            {customizationFoodId === item.id && (
              <View style={styles.customizationPanel}>
                <View style={styles.customizationPanelHeader}>
                  <View style={styles.customizationPanelTitle}>
                    <Text style={styles.formHeading}>Customize {item.name}</Text>
                    <Text style={styles.foodStatus}>
                      Changes are saved for this food item only.
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setCustomizationFoodId(null)}
                    disabled={customizationSaving}
                    accessibilityRole="button"
                    accessibilityLabel="Close customization manager"
                  >
                    <Feather name="x" size={22} color="#666666" />
                  </TouchableOpacity>
                </View>

                {customizationLoading ? (
                  <ActivityIndicator color="#C54812" />
                ) : (
                  <>
                    <Text style={styles.label}>Customer choices</Text>
                    {customizationOptions.length === 0 ? (
                      <Text style={styles.emptyText}>
                        No choices have been added for this item yet.
                      </Text>
                    ) : (
                      customizationOptions.map((option) => (
                        <Text key={option.id} style={styles.customizationListItem}>
                          {option.name} ({option.option_type}) - R
                          {Number(option.additional_price).toFixed(2)}
                        </Text>
                      ))
                    )}

                    <Text style={styles.label}>Removable ingredients</Text>
                    {optionalIngredients.length === 0 ? (
                      <Text style={styles.emptyText}>
                        No removable ingredients have been added.
                      </Text>
                    ) : (
                      optionalIngredients.map((ingredient) => (
                        <Text
                          key={ingredient.id}
                          style={styles.customizationListItem}
                        >
                          {ingredient.name}
                        </Text>
                      ))
                    )}
                  </>
                )}

                {customizationError && (
                  <Text style={styles.errorText}>{customizationError}</Text>
                )}

                <Text style={styles.label}>Add a customer choice</Text>
                <TextInput
                  style={styles.input}
                  value={optionName}
                  onChangeText={setOptionName}
                  placeholder="Choice name (e.g. Extra cheese)"
                />
                <TextInput
                  style={[styles.input, styles.customizationInput]}
                  value={optionDescription}
                  onChangeText={setOptionDescription}
                  placeholder="Description (optional)"
                />
                <Text style={styles.label}>Choice type</Text>
                <View style={styles.optionTypeRow}>
                  {(['side', 'drink', 'extra'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.optionTypeButton,
                        optionType === type && styles.optionTypeButtonSelected,
                      ]}
                      onPress={() => setOptionType(type)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: optionType === type }}
                    >
                      <Text
                        style={[
                          styles.optionTypeText,
                          optionType === type && styles.optionTypeTextSelected,
                        ]}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  style={[styles.input, styles.customizationInput]}
                  value={optionPrice}
                  onChangeText={setOptionPrice}
                  placeholder="Additional price (R)"
                  keyboardType="decimal-pad"
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.customizationActionButton,
                    (customizationSaving || customizationLoading) &&
                      styles.disabledButton,
                  ]}
                  onPress={handleAddCustomization}
                  disabled={customizationSaving || customizationLoading}
                >
                  {customizationSaving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Add Customer Choice</Text>
                  )}
                </TouchableOpacity>

                <Text style={styles.label}>Add a removable ingredient</Text>
                <TextInput
                  style={styles.input}
                  value={optionalIngredientName}
                  onChangeText={setOptionalIngredientName}
                  placeholder="Ingredient name"
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.customizationActionButton,
                    (customizationSaving || customizationLoading) &&
                      styles.disabledButton,
                  ]}
                  onPress={handleAddOptionalIngredient}
                  disabled={customizationSaving || customizationLoading}
                >
                  {customizationSaving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>Add Removable Ingredient</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      )}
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
  content: {
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 24,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 28,
  },
  categoryForm: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  categoryDescription: {
    marginTop: 10,
  },
  formHeading: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#222222',
  },
  imagePreview: {
    width: '100%',
    height: 170,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: '#EEE8E2',
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryPicker: {
    marginBottom: 4,
  },
  categoryPickerTrigger: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  categoryPickerValue: {
    color: '#333333',
    fontSize: 15,
  },
  categoryPlaceholder: {
    color: '#777777',
  },
  categoryPickerOptions: {
    maxHeight: 200,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  categoryOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  selectedCategory: {
    backgroundColor: '#251A16',
    borderColor: '#251A16',
  },
  categoryText: {
    color: '#333333',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  availabilityButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  availableButton: {
    backgroundColor: '#E9F5EF',
  },
  unavailableButton: {
    backgroundColor: '#FCE8E8',
  },
  availabilityText: {
    fontWeight: 'bold',
    color: '#24765D',
  },
  button: {
    backgroundColor: '#C54812',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#666666',
    fontWeight: '600',
  },
  listHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#251A16',
    marginBottom: 14,
  },
  foodCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  manageCustomizationButton: {
    backgroundColor: '#F3E9E1',
    padding: 11,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  manageCustomizationText: {
    color: '#813A1D',
    fontWeight: 'bold',
  },
  customizationPanel: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8DED5',
    marginBottom: 14,
  },
  customizationPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  customizationPanelTitle: {
    flex: 1,
    marginRight: 12,
  },
  customizationListItem: {
    color: '#555555',
    fontSize: 14,
    marginBottom: 6,
  },
  customizationInput: {
    marginTop: 10,
  },
  optionTypeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionTypeButton: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 6,
  },
  optionTypeButtonSelected: {
    borderColor: '#251A16',
    backgroundColor: '#251A16',
  },
  optionTypeText: {
    color: '#444444',
    fontWeight: '600',
  },
  optionTypeTextSelected: {
    color: '#FFFFFF',
  },
  customizationActionButton: {
    marginTop: 12,
  },
  foodCardImage: {
    width: '100%',
    height: 150,
    borderRadius: 9,
    marginBottom: 12,
    backgroundColor: '#EEE8E2',
  },
  foodName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#251A16',
  },
  foodDescription: {
    fontSize: 14,
    color: '#666666',
    marginTop: 6,
  },
  foodPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 8,
  },
  foodStatus: {
    fontSize: 13,
    color: '#666666',
    marginTop: 5,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
  },
  editButton: {
    backgroundColor: '#251A16',
    padding: 10,
    borderRadius: 6,
    marginRight: 10,
    minWidth: 75,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#B3261E',
    padding: 10,
    borderRadius: 6,
    minWidth: 75,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#666666',
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#666666',
  },
  errorText: {
    color: '#C62828',
    marginTop: 12,
  },
});
