
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { loadAdminOrders } from '../features/admin/adminSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { AdminOrder } from '../features/orders/orderTypes';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import AdminBarChart from '../components/AdminBarChart';
import ScreenHeader from '../components/ScreenHeader';

export default function AdminDashboardScreen() {
  const dispatch = useAppDispatch();
const navigation =
  useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { orders, isLoading, error } = useAppSelector(
    (state) => state.admin
  );

  useEffect(() => {
    dispatch(loadAdminOrders());
  }, [dispatch]);

  const totalRevenue = orders
    .filter((order) => order.payment_status === 'paid')
    .reduce((total, order) => total + Number(order.total_amount), 0);

    const orderStatusData = [
  {
    label: 'Pending',
    value: orders.filter((order) => order.order_status === 'pending').length,
  },
  {
    label: 'Confirmed',
    value: orders.filter((order) => order.order_status === 'confirmed').length,
  },
  {
    label: 'Preparing',
    value: orders.filter((order) => order.order_status === 'preparing').length,
  },
  {
    label: 'Out for delivery',
    value: orders.filter((order) => order.order_status === 'out_for_delivery').length,
  },
  {
    label: 'Delivered',
    value: orders.filter((order) => order.order_status === 'delivered').length,
  },
  {
    label: 'Cancelled',
    value: orders.filter((order) => order.order_status === 'cancelled').length,
  },
];
const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// Calculate paid revenue for the last seven days.
const revenueData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (6 - index));

  const dateKey = getDateKey(date);

  const dailyRevenue = orders
    .filter((order) => {
      const orderDate = new Date(order.created_at);

      return (
        order.payment_status === 'paid' &&
        getDateKey(orderDate) === dateKey
      );
    })
    .reduce(
      (total, order) => total + Number(order.total_amount),
      0
    );

  return {
    label: date.toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
    }),
    value: Math.round(dailyRevenue * 100) / 100,
  };
});
  const renderOrder = ({ item }: { item: AdminOrder }) => (
    <View style={styles.orderCard}>
      <Text style={styles.customerName}>
        {item.customer_name} {item.customer_surname}
      </Text>

      <Text style={styles.orderDetail}>
        {item.customer_email}
      </Text>

      <Text style={styles.orderDetail}>
        Order: {item.id}
      </Text>

      <Text style={styles.orderDetail}>
        Total: R{Number(item.total_amount).toFixed(2)}
      </Text>

      <Text style={styles.orderDetail}>
        Order status: {item.order_status}
      </Text>

      <Text style={styles.orderDetail}>
        Payment status: {item.payment_status}
      </Text>

      <Text style={styles.orderDetail}>
        Items: {item.items.length}
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} rightLabel="Admin" />
      <ScrollView style={styles.container}>
      <Text style={styles.heading}>Admin Dashboard</Text>
      <Text style={styles.subtitle}>Amora Dining Management</Text>
<TouchableOpacity
  style={styles.managementButton}
  onPress={() => navigation.navigate('AdminRestaurant')}
>
  <Text style={styles.managementButtonText}>
    Manage Restaurant Information
  </Text>
</TouchableOpacity>
<TouchableOpacity
  style={styles.managementButton}
  onPress={() => navigation.navigate('AdminFood')}
>
  <Text style={styles.managementButtonText}>
    Manage Food Items
  </Text>
</TouchableOpacity>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Total Orders</Text>
        <Text style={styles.summaryValue}>{orders.length}</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Paid Revenue</Text>
        <Text style={styles.summaryValue}>
          R{totalRevenue.toFixed(2)}
        </Text>
      </View>
<AdminBarChart
  title="Orders by Status"
  data={orderStatusData}
/>
<AdminBarChart
  title="Revenue Over the Last 7 Days"
  data={revenueData}
  formatValue={(value) => `R${value.toFixed(0)}`}
/>
      <Text style={styles.sectionHeading}>Customer Orders</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#C54812" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : orders.length === 0 ? (
        <Text style={styles.emptyText}>No orders found.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.orderList}
        />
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
    padding: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#251A16',
  },
  subtitle: {
    fontSize: 15,
    color: '#777777',
    marginTop: 5,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#F0F4F1',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  summaryLabel: {
    color: '#555555',
    fontSize: 14,
  },
  summaryValue: {
    color: '#251A16',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 5,
  },
  sectionHeading: {
    color: '#251A16',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 12,
  },
  orderList: {
    paddingBottom: 20,
  },
  orderCard: {
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  customerName: {
    color: '#251A16',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  orderDetail: {
    color: '#555555',
    marginTop: 5,
  },
  errorText: {
    color: '#B00020',
    textAlign: 'center',
  },
  emptyText: {
    color: '#777777',
    textAlign: 'center',
  },
  managementButton: {
  backgroundColor: '#C54812',
  padding: 15,
  borderRadius: 10,
  alignItems: 'center',
  marginBottom: 18,
},
managementButtonText: {
  color: '#FFFFFF',
  fontSize: 15,
  fontWeight: 'bold',
},
});
