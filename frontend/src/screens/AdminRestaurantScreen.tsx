import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  loadRestaurant,
  saveRestaurant,
} from '../features/admin/adminSlice';
import ScreenHeader from '../components/ScreenHeader';

export default function AdminRestaurantScreen() {
  const dispatch = useAppDispatch();

  const {
    restaurant,
    restaurantLoading,
    restaurantError,
    restaurantUpdating,
  } = useAppSelector((state) => state.admin);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    dispatch(loadRestaurant());
  }, [dispatch]);

  useEffect(() => {
    if (restaurant) {
      setName(restaurant.name);
      setDescription(restaurant.description || '');
      setAddress(restaurant.address || '');
      setContactNumber(restaurant.contact_number || '');
      setEmail(restaurant.email || '');
      setImageUrl(restaurant.image_url || '');
    }
  }, [restaurant]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Restaurant name is required.');
      return;
    }

    const save = async () => {
      const result = await dispatch(
        saveRestaurant({
          name: name.trim(),
          description: description.trim() || null,
          address: address.trim() || null,
          contact_number: contactNumber.trim() || null,
          email: email.trim() || null,
          image_url: imageUrl.trim() || null,
        })
      );

      if (saveRestaurant.fulfilled.match(result)) {
        Alert.alert('Success', 'Restaurant information updated successfully.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to save these restaurant changes?')) {
        await save();
      }
      return;
    }

    Alert.alert(
      'Save Changes',
      'Are you sure you want to save these restaurant changes?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => void save() },
      ]
    );
  };

  if (restaurantLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#C54812" />
        <Text style={styles.loadingText}>
          Loading restaurant information...
        </Text>
      </View>
    );
  }

  if (restaurantError && !restaurant) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{restaurantError}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => dispatch(loadRestaurant())}
        >
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader rightLabel="Admin" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
      <Text style={styles.heading}>Restaurant Management</Text>
      <Text style={styles.subtitle}>
        View and update your restaurant information.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Restaurant Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Restaurant name"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder="Restaurant description"
          multiline
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="Restaurant address"
        />

        <Text style={styles.label}>Contact Number</Text>
        <TextInput
          style={styles.input}
          value={contactNumber}
          onChangeText={setContactNumber}
          placeholder="Contact number"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Restaurant email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Image URL</Text>
        <TextInput
          style={styles.input}
          value={imageUrl}
          onChangeText={setImageUrl}
          placeholder="Restaurant image URL"
          autoCapitalize="none"
        />

        {restaurantError && (
          <Text style={styles.errorText}>{restaurantError}</Text>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            restaurantUpdating && styles.disabledButton,
          ]}
          onPress={handleSave}
          disabled={restaurantUpdating}
        >
          {restaurantUpdating ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Save Restaurant Information
            </Text>
          )}
        </TouchableOpacity>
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
  content: {
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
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
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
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
  loadingText: {
    marginTop: 12,
    color: '#666666',
  },
  errorText: {
    color: '#C62828',
    marginTop: 12,
  },
});