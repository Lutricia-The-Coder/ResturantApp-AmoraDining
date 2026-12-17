
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadOrders } from '../features/orders/orderSlice';
import type { Order } from '../features/orders/orderTypes';

export default function OrderHistoryScreen() {
  const dispatch = useAppDispatch();

  const { orders, isLoading, error } = useAppSelector(
    (state) => state.orders
  );

  useEffect(() => {
    dispatch(loadOrders());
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

  if (isLoading && orders.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#153D30" />
        <Text style={styles.loadingText}>
          Loading your orders...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Orders</Text>
      <Text style={styles.subtitle}>
        View your previous orders and payment details.
      </Text>

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.listContent}
        refreshing={isLoading}
        onRefresh={() => dispatch(loadOrders())}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No orders yet
            </Text>
            <Text style={styles.emptyText}>
              Your orders will appear here after you place an order.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F6',
    paddingTop: 55,
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: '#153D30',
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginTop: 6,
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 30,
    flexGrow: 1,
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
    color: '#153D30',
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
    color: '#153D30',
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
    backgroundColor: '#FFFFFF',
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
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#153D30',
  },
  emptyText: {
    fontSize: 14,
    color: '#777777',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  errorText: {
    color: '#C0392B',
    marginBottom: 12,
  },
});
