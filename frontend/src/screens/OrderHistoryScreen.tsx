
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import ScreenHeader from '../components/ScreenHeader';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadOrders } from '../features/orders/orderSlice';
import { loadRestaurant } from '../features/admin/adminSlice';
import type { Order } from '../features/orders/orderTypes';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderHistory'>;

export default function OrderHistoryScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();

  const { orders, isLoading, error } = useAppSelector(
    (state) => state.orders
  );

  useEffect(() => {
    dispatch(loadOrders());
    dispatch(loadRestaurant());
  }, [dispatch]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const formatAmount = (amount: number) => {
    return `R${Number(amount).toFixed(2)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'confirmed':
      case 'delivered':
        return '#238636';
      case 'failed':
      case 'cancelled':
        return '#C0392B';
      default:
        return '#B7791F';
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderTitle}>Order</Text>
          <Text style={styles.orderId}>
            #{item.id.slice(0, 8).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.orderDate}>
          {formatDate(item.created_at)}
        </Text>
      </View>

      <View style={styles.divider} />

      {item.items?.map((orderItem) => (
        <View key={orderItem.id} style={styles.itemRow}>
          <Text style={styles.itemName}>
            {orderItem.quantity} x {orderItem.food_name}
          </Text>

          <Text style={styles.itemPrice}>
            {formatAmount(orderItem.subtotal)}
          </Text>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalAmount}>
          {formatAmount(item.total_amount)}
        </Text>
      </View>

      <View style={styles.statusRow}>
        <View>
          <Text style={styles.statusLabel}>Order status</Text>
          <Text
            style={[
              styles.statusValue,
              { color: getStatusColor(item.order_status) },
            ]}
          >
            {item.order_status.replace(/_/g, ' ')}
          </Text>
        </View>

        <View>
          <Text style={styles.statusLabel}>Payment status</Text>
          <Text
            style={[
              styles.statusValue,
              { color: getStatusColor(item.payment_status) },
            ]}
          >
            {item.payment_status}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} />

      <Text style={styles.heading}>Your orders</Text>

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {isLoading && orders.length === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#C54812" />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={[
            styles.listContent,
            orders.length === 0 && styles.emptyListContent,
          ]}
          refreshing={isLoading}
          onRefresh={() => dispatch(loadOrders())}
          ListEmptyComponent={
            error ? undefined : (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Text style={styles.emptyIconText}>▤</Text>
                </View>
                <Text style={styles.emptyTitle}>No orders yet</Text>
                <Text style={styles.emptyText}>
                  Once you place an order it will show up here with its live status.
                </Text>
                <Pressable
                  style={styles.browseButton}
                  onPress={() => navigation.navigate('Menu')}
                >
                  <Text style={styles.browseButtonText}>Browse the menu</Text>
                </Pressable>
              </View>
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBF9F6',
  },
  heading: {
    fontSize: 27,
    fontFamily: 'Georgia',
    fontWeight: '700',
    color: '#241A17',
    paddingHorizontal: 22,
    paddingTop: 19,
    paddingBottom: 8,
  },
  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
    paddingHorizontal: 22,
  },
  emptyListContent: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8EAE7',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderTitle: {
    fontSize: 13,
    color: '#777777',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '700',
    color: '#251A16',
    marginTop: 3,
  },
  orderDate: {
    fontSize: 12,
    color: '#777777',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 14,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  itemPrice: {
    fontSize: 14,
    color: '#333333',
    marginLeft: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#251A16',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  statusLabel: {
    fontSize: 12,
    color: '#777777',
    textTransform: 'capitalize',
  },
  statusValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 5,
    textTransform: 'capitalize',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FBF9F6',
  },
  loadingText: {
    marginTop: 12,
    color: '#777777',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingBottom: 34,
    alignSelf: 'stretch',
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F3EFEB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyIconText: {
    color: '#7C7068',
    fontSize: 26,
  },
  emptyTitle: {
    fontSize: 23,
    fontFamily: 'Georgia',
    fontWeight: '700',
    color: '#241A17',
  },
  emptyText: {
    maxWidth: 330,
    fontSize: 15,
    color: '#6E7F9F',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 23,
  },
  browseButton: {
    minWidth: 182,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#C54812',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 27,
    paddingHorizontal: 22,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    color: '#C0392B',
    marginHorizontal: 22,
    marginTop: 8,
  },
});
