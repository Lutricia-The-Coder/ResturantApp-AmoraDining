
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {  loadCategories,loadFoodItems, loadFoodItemsByCategory,} from '../features/menu/menuSlice';
import { logoutUser } from '../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { FoodItem } from '../features/menu/menuTypes';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

export default function MenuScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const [searchQuery, setSearchQuery] = useState('');

  const { categories, foodItems, isLoading, error } = useAppSelector(
    (state) => state.menu
  );

  const { isAuthenticated, user } = useAppSelector(
    (state) => state.auth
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

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();
  const filteredFoodItems = foodItems.filter((item) =>
    [item.name, item.description, item.ingredients]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLocaleLowerCase().includes(normalizedSearch))
  );

  const renderFoodItem = ({ item }: { item: FoodItem }) => (
    <Pressable
  style={styles.foodCard}
  onPress={() =>
    navigation.navigate('FoodDetails', { foodItemId: item.id })
  }
>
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
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Amora Dining</Text>
          <Text style={styles.subtitle}>
            Delicious meals, made with love.
          </Text>
        </View>

        {isAuthenticated ? (
          <View style={styles.accountSection}>
  <Text style={styles.welcomeText}>
    Hi, {user?.name}
  </Text>

  <View style={styles.accountActions}>
  <Pressable
    style={styles.accountButton}
    onPress={() => navigation.navigate('Cart')}
  >
    <Text style={styles.accountButtonText}>My Cart</Text>
  </Pressable>

  <Pressable
    style={styles.accountButton}
    onPress={() => navigation.navigate('OrderHistory')}
  >
    <Text style={styles.accountButtonText}>My Orders</Text>
  </Pressable>
<Pressable
  style={styles.accountButton}
  onPress={() => navigation.navigate('Profile')}
>
  <Text style={styles.accountButtonText}>My Profile</Text>
</Pressable>
{user?.role === 'admin' && (
  <Pressable
    style={styles.accountButton}
    onPress={() => navigation.navigate('AdminDashboard')}
  >
    <Text style={styles.accountButtonText}>
      Admin Dashboard
    </Text>
  </Pressable>
)}
  <Pressable
    style={styles.accountButton}
    onPress={() => dispatch(logoutUser())}
  >
    <Text style={styles.accountButtonText}>Log Out</Text>
  </Pressable>
</View>
</View>
        ) : (
          <Pressable
            style={styles.accountButton}
            onPress={() => navigation.navigate('Auth')}
          >
            <Text style={styles.accountButtonText}>Sign In</Text>
          </Pressable>
        )}
      </View>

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
      <TextInput
        style={styles.searchInput}
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search menu items"
        accessibilityLabel="Search menu items"
        returnKeyType="search"
      />

      {isLoading ? (
        <ActivityIndicator size="large" color="#153D30" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : filteredFoodItems.length === 0 ? (
        <Text style={styles.emptyText}>
          {normalizedSearch
            ? 'No menu items match your search.'
            : 'No food items are currently available.'}
        </Text>
      ) : (
        <FlatList
          data={filteredFoodItems}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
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
  },
  accountSection: {
    alignItems: 'flex-end',
  },
  welcomeText: {
    color: '#153D30',
    fontWeight: '600',
    marginBottom: 6,
  },
  accountButton: {
    backgroundColor: '#153D30',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  accountButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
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
  searchInput: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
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
  accountActions: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
},
});
