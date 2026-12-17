
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logoutUser } from '../features/auth/authSlice';

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Amora Dining</Text>

      <Text style={styles.welcome}>
        Welcome, {user?.name}!
      </Text>

      <Text style={styles.subtitle}>
        Delicious meals, made with love.
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => dispatch(logoutUser())}
      >
        <Text style={styles.buttonText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#153D30',
    marginBottom: 20,
  },
  welcome: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#777777',
  },
  button: {
    backgroundColor: '#153D30',
    padding: 15,
    borderRadius: 10,
    marginTop: 30,
    minWidth: 150,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});