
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
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  loadCategories,
  loadFoodItems,
  loadFoodItemsByCategory,
} from '../features/menu/menuSlice';
import { loadRestaurant } from '../features/admin/adminSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { FoodItem } from '../features/menu/menuTypes';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

export default function MenuScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const isNarrow = width < 600;
  const horizontalPadding = isNarrow ? 16 : 40;
  const imageSize = isNarrow ? 110 : 150;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const { categories, foodItems, isLoading, error } = useAppSelector(
    (state) => state.menu
  );
  const { restaurant } = useAppSelector((state) => state.admin);

  const { isAuthenticated, user } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    dispatch(loadCategories());
    dispatch(loadFoodItems());
    dispatch(loadRestaurant());
  }, [dispatch]);

  const handleCategoryPress = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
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
      style={[
        styles.foodCard,
        isNarrow
          ? { minHeight: 128, borderRadius: 24 }
          : { minHeight: 150, borderRadius: 32 },
      ]}
      onPress={() =>
        navigation.navigate('FoodDetails', { foodItemId: item.id })
      }
    >
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={[styles.foodImage, { width: imageSize, height: imageSize }]}
        />
      ) : (
        <View
          style={[
            styles.imagePlaceholder,
            { width: imageSize, height: imageSize },
          ]}
        >
          <Text style={styles.placeholderText}>A</Text>
        </View>
      )}

      <View
        style={[
          styles.foodInfo,
          isNarrow ? { paddingHorizontal: 12, paddingVertical: 12 } : null,
        ]}
      >
        <Text
          style={[
            styles.foodName,
            isNarrow
              ? { fontSize: 17, paddingRight: 75 }
              : null,
          ]}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        <Text
          style={[
            styles.foodDescription,
            isNarrow
              ? { fontSize: 13, lineHeight: 18, paddingRight: 8 }
              : null,
          ]}
          numberOfLines={2}
        >
          {item.description || 'A delicious meal from the menu.'}
        </Text>
        <View style={styles.foodFooter}>
          <Text style={styles.ageText}>
            {item.is_available ? 'Available' : 'Unavailable'}
          </Text>
          <Text style={styles.viewItemText}>View item {'>'}</Text>
        </View>
      </View>

      <Text
        style={[
          styles.foodPrice,
          isNarrow
            ? { right: 12, top: 12, fontSize: 15 }
            : null,
        ]}
      >
        R{Number(item.price).toFixed(2)}
      </Text>
    </Pressable>
  );

  return (
    <View
      style={[
        styles.container,
        { paddingHorizontal: horizontalPadding, paddingTop: isNarrow ? 16 : 28 },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.brandGroup}>
          <View
            style={[
              styles.brandMark,
              isNarrow && { width: 44, height: 44, borderRadius: 12, marginRight: 10 },
            ]}
          >
            <Text style={styles.brandMarkText}>A</Text>
          </View>
          <Text
            style={[styles.heading, isNarrow && { fontSize: 20 }]}
            numberOfLines={1}
          >
            {restaurant?.name || 'Amora Dining'}
          </Text>
        </View>

        <Pressable
          style={styles.statusButton}
          onPress={() =>
            isAuthenticated
              ? navigation.navigate(user?.role === 'admin' ? 'AdminDashboard' : 'Profile')
              : navigation.navigate('Auth')
          }
        >
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>
            {isAuthenticated && user?.role === 'admin' ? 'Admin' : 'Open'}
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.hero,
          { height: isNarrow ? 220 : 270, borderRadius: isNarrow ? 24 : 36 },
        ]}
      >
        {restaurant?.image_url ? (
          <Image
            source={{ uri: restaurant.image_url }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.heroPlaceholder]} />
        )}
        <View style={styles.heroOverlay} />
        <View
          style={[
            styles.heroContent,
            isNarrow
              ? { left: 20, right: 20, bottom: 22 }
              : { left: 32, right: 32, bottom: 30 },
          ]}
        >
          {restaurant?.name ? (
            <View style={styles.heroLabel}>
              <Text style={styles.heroLabelText}>{restaurant.name}</Text>
            </View>
          ) : null}
          <Text
            style={[
              styles.heroTitle,
              isNarrow && { fontSize: 30, lineHeight: 34 },
            ]}
            numberOfLines={3}
          >
            {restaurant?.description || 'Fresh food, made for you.'}
          </Text>
        </View>
      </View>

      {restaurant?.address ? (
        <Text style={styles.addressText}>{restaurant.address}</Text>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        <Pressable
          style={[
            styles.categoryButton,
            selectedCategoryId === null && styles.categoryButtonActive,
          ]}
          onPress={() => handleCategoryPress(null)}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategoryId === null && styles.categoryTextActive,
            ]}
          >
            All
          </Text>
        </Pressable>

        {categories.map((category) => (
          <Pressable
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategoryId === category.id && styles.categoryButtonActive,
            ]}
            onPress={() => handleCategoryPress(category.id)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategoryId === category.id && styles.categoryTextActive,
              ]}
            >
              {category.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.menuSection}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search menu"
          accessibilityLabel="Search menu items"
          returnKeyType="search"
        />

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#153D30" />
          </View>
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
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem} onPress={() => undefined}>
          <Text style={styles.navIconActive}>○</Text>
          <Text style={styles.navLabelActive}>Menu</Text>
        </Pressable>
        <Pressable
          style={styles.navItem}
          onPress={() => isAuthenticated ? navigation.navigate('Cart') : navigation.navigate('Auth')}
        >
          <Text style={styles.navIcon}>□</Text>
          <Text style={styles.navLabel}>Cart</Text>
        </Pressable>
        <Pressable
          style={styles.navItem}
          onPress={() => isAuthenticated ? navigation.navigate('OrderHistory') : navigation.navigate('Auth')}
        >
          <Text style={styles.navIcon}>▧</Text>
          <Text style={styles.navLabel}>Orders</Text>
        </Pressable>
        <Pressable
          style={styles.navItem}
          onPress={() => isAuthenticated ? navigation.navigate('Profile') : navigation.navigate('Auth')}
        >
          <Text style={styles.navIcon}>○</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 40,
    paddingTop: 28,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#25151A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  heading: {
    fontSize: 26,
    fontFamily: 'Georgia',
    fontWeight: '800',
    color: '#24161A',
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7ED4A7',
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#21C57A',
    marginRight: 8,
  },
  statusText: {
    color: '#2D7861',
    fontWeight: '600',
  },
  hero: {
    height: 270,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: '#25151A',
  },
  heroPlaceholder: {
    backgroundColor: '#3A2527',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 12, 12, 0.48)',
  },
  heroContent: {
    position: 'absolute',
    left: 32,
    right: 32,
    bottom: 30,
  },
  heroLabel: {
    alignSelf: 'flex-start',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 18,
    paddingVertical: 9,
    marginBottom: 14,
  },
  heroLabelText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  heroTitle: {
    maxWidth: 650,
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '800',
  },
  addressText: {
    color: '#4C73A4',
    fontSize: 15,
    marginTop: 16,
    marginBottom: 12,
  },
  categoryList: {
    flexGrow: 0,
    paddingBottom: 12,
  },
  categoryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCDDE1',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginRight: 12,
  },
  categoryButtonActive: {
    backgroundColor: '#25151A',
    borderColor: '#25151A',
  },
  categoryText: {
    color: '#8A817E',
    fontSize: 15,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  menuSection: {
    flex: 1,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#E5E2DE',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  foodList: {
    paddingBottom: 100,
  },
  foodCard: {
    flexDirection: 'row',
    minHeight: 150,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E1DF',
    borderRadius: 32,
    marginBottom: 16,
    overflow: 'hidden',
    alignItems: 'center',
    position: 'relative',
  },
  foodImage: {
    width: 150,
    height: 150,
    borderRadius: 26,
  },
  imagePlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 26,
    backgroundColor: '#EEEAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#25151A',
    fontSize: 34,
    fontFamily: 'Georgia',
    fontWeight: '800',
  },
  foodInfo: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  foodName: {
    fontSize: 22,
    fontFamily: 'Georgia',
    fontWeight: '800',
    color: '#24161A',
    paddingRight: 120,
  },
  foodDescription: {
    color: '#6D7FA5',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 8,
    paddingRight: 30,
  },
  foodPrice: {
    position: 'absolute',
    right: 24,
    top: 18,
    fontSize: 19,
    fontFamily: 'Georgia',
    fontWeight: '800',
    color: '#C64B32',
  },
  foodFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  ageText: {
    color: '#25151A',
    backgroundColor: '#F5F1ED',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
  },
  viewItemText: {
    color: '#C64B32',
    fontWeight: '700',
  },
  errorText: {
    color: '#B00020',
    textAlign: 'center',
    marginTop: 20,
  },
  emptyText: {
    color: '#777777',
    textAlign: 'center',
    marginTop: 20,
  },
  loadingState: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 76,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E9E6E2',
  },
  navItem: {
    width: 90,
    alignItems: 'center',
  },
  navIcon: {
    color: '#696969',
    fontSize: 24,
    lineHeight: 26,
  },
  navIconActive: {
    color: '#C64B32',
    fontSize: 24,
    lineHeight: 26,
  },
  navLabel: {
    color: '#696969',
    fontSize: 13,
  },
  navLabelActive: {
    color: '#C64B32',
    fontSize: 13,
  },
});
