import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchProfile,
  updateProfile,
} from '../features/auth/authSlice';

const ProfileScreen = () => {
  const dispatch = useAppDispatch();

  const {
    user,
    profileLoading,
    profileError,
  } = useAppSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setSurname(user.surname);
      setEmail(user.email);
      setContactNumber(user.contact_number);
      setAddress(user.address);
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    setSuccessMessage('');

    const saveProfile = async () => {
      const result = await dispatch(
        updateProfile({
          name: name.trim(),
          surname: surname.trim(),
          email: email.trim(),
          contact_number: contactNumber.trim(),
          address: address.trim(),
        })
      );

      if (updateProfile.fulfilled.match(result)) {
        setSuccessMessage('Profile updated successfully.');
        Alert.alert('Success', 'Profile updated successfully.');
      }
    };

    const confirmationMessage =
      'Are you sure you want to save these profile changes?';

    if (Platform.OS === 'web') {
      if (window.confirm(confirmationMessage)) {
        await saveProfile();
      }
      return;
    }

    Alert.alert(
      'Save Changes',
      confirmationMessage,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => void saveProfile() },
      ]
    );
  };

  if (!user && profileLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B4513" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.subtitle}>
        View and update your personal information.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your first name"
        />

        <Text style={styles.label}>Surname</Text>
        <TextInput
          style={styles.input}
          value={surname}
          onChangeText={setSurname}
          placeholder="Enter your surname"
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Contact Number</Text>
        <TextInput
          style={styles.input}
          value={contactNumber}
          onChangeText={setContactNumber}
          placeholder="Enter your contact number"
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Delivery Address</Text>
        <TextInput
          style={[styles.input, styles.addressInput]}
          value={address}
          onChangeText={setAddress}
          placeholder="Enter your delivery address"
          multiline
        />

        <View style={styles.paymentSection}>
          <Text style={styles.paymentTitle}>Payment Method</Text>

        {user && user.card_brand && user.card_last_four ? (
            <>
              <Text style={styles.paymentText}>
                {user.card_brand}
              </Text>
              <Text style={styles.paymentDetails}>
                Card ending in **** {user.card_last_four}
              </Text>
              <Text style={styles.paymentHint}>
                You can select or change your card securely during checkout.
              </Text>
            </>
          ) : (
            <Text style={styles.paymentHint}>
              No payment card has been saved yet. Your card details will be
              processed securely through Paystack during checkout.
            </Text>
          )}
        </View>

        {profileError ? (
          <Text style={styles.errorText}>{profileError}</Text>
        ) : null}

        {successMessage ? (
          <Text style={styles.successText}>{successMessage}</Text>
        ) : null}

        <Pressable
          style={[
            styles.button,
            profileLoading && styles.disabledButton,
          ]}
          onPress={handleUpdateProfile}
          disabled={profileLoading}
        >
          {profileLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Save Changes</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2C1810',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#777777',
    marginBottom: 24,
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C1810',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    marginBottom: 16,
    color: '#222222',
  },
  addressInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#8B4513',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#C62828',
    marginBottom: 12,
  },
  successText: {
    color: '#2E7D32',
    marginBottom: 12,
  },
    paymentSection: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    backgroundColor: '#FAF7F5',
  },
  paymentTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2C1810',
    marginBottom: 10,
  },
  paymentText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2C1810',
    marginBottom: 5,
  },
  paymentDetails: {
    fontSize: 14,
    color: '#555555',
    marginBottom: 8,
  },
  paymentHint: {
    fontSize: 13,
    color: '#777777',
    lineHeight: 19,
  },
});

export default ProfileScreen;