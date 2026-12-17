
import { useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
    <View style={styles.container}>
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

      <Text style={styles.sectionHeading}>Customer Orders</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#153D30" />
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#153D30',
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
    color: '#153D30',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 5,
  },
  sectionHeading: {
    color: '#153D30',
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
    color: '#153D30',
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
  backgroundColor: '#153D30',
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
