
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  loadCategories,
  loadFoodItems,
  loadFoodItemsByCategory,
} from '../features/menu/menuSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { FoodItem } from '../features/menu/menuTypes';

export default function MenuScreen() {
  const dispatch = useAppDispatch();

  const { categories, foodItems, isLoading, error } = useAppSelector(
    (state) => state.menu
  );

  useEffect(() => {
    dispatch(loadCategories());
    dispatch(loadFoodItems());
  }, [dispatch]);

  const handleCategoryPress = (categoryId: string | null) => {
    if (categoryId) {
      dispatch(loadFoodItemsByCategory(categoryId));
    } else {
      dispatch(loadFoodItems());
    }
  };

  const renderFoodItem = ({ item }: { item: FoodItem }) => (
    <View style={styles.foodCard}>
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={styles.foodImage}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderText}>Amora Dining</Text>
        </View>
      )}

      <View style={styles.foodInfo}>
        <Text style={styles.foodName}>{item.name}</Text>

        <Text style={styles.foodDescription}>
          {item.description || 'A delicious meal from Amora Dining.'}
        </Text>

        <Text style={styles.foodPrice}>
          R{Number(item.price).toFixed(2)}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Amora Dining</Text>

      <Text style={styles.subtitle}>
        Delicious meals, made with love.
      </Text>

      <Text style={styles.sectionHeading}>Food Categories</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryList}
      >
        <Pressable
          style={styles.categoryButton}
          onPress={() => handleCategoryPress(null)}
        >
          <Text style={styles.categoryText}>All</Text>
        </Pressable>

        {categories.map((category) => (
          <Pressable
            key={category.id}
            style={styles.categoryButton}
            onPress={() => handleCategoryPress(category.id)}
          >
            <Text style={styles.categoryText}>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.sectionHeading}>Our Menu</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#153D30" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : foodItems.length === 0 ? (
        <Text style={styles.emptyText}>
          No food items are currently available.
        </Text>
      ) : (
        <FlatList
          data={foodItems}
          keyExtractor={(item) => item.id}
          renderItem={renderFoodItem}
          contentContainerStyle={styles.foodList}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#153D30',
  },
  subtitle: {
    fontSize: 15,
    color: '#777777',
    marginTop: 5,
    marginBottom: 25,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#153D30',
    marginBottom: 12,
  },
  categoryList: {
    flexGrow: 0,
    marginBottom: 25,
  },
  categoryButton: {
    backgroundColor: '#153D30',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginRight: 10,
  },
  categoryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  foodList: {
    paddingBottom: 20,
  },
  foodCard: {
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    marginBottom: 18,
    overflow: 'hidden',
  },
  foodImage: {
    width: '100%',
    height: 180,
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#E5EBE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#153D30',
    fontSize: 18,
    fontWeight: 'bold',
  },
  foodInfo: {
    padding: 15,
  },
  foodName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#153D30',
  },
  foodDescription: {
    color: '#666666',
    marginTop: 6,
  },
  foodPrice: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#153D30',
    marginTop: 10,
  },
  errorText: {
    color: '#B00020',
    textAlign: 'center',
  },
  emptyText: {
    color: '#777777',
    textAlign: 'center',
    marginTop: 20,
  },
});
