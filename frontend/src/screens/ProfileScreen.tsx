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
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import ScreenHeader from '../components/ScreenHeader';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchProfile,
  logoutUser,
  updateProfile,
} from '../features/auth/authSlice';
import { loadRestaurant } from '../features/admin/adminSlice';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const ProfileScreen = ({ navigation }: Props) => {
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
    dispatch(loadRestaurant());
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
      } else {
        Alert.alert(
          'Unable to save profile',
          result.error.message || 'Please try again.'
        );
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

  const handleSignOut = () => {
    const signOut = async () => {
      const result = await dispatch(logoutUser());
      if (logoutUser.fulfilled.match(result)) {
        Alert.alert('Signed out', 'You have been signed out successfully.');
      } else {
        Alert.alert('Unable to sign out', 'Please try again.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        void signOut();
      }
      return;
    }

    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  if (!user && profileLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C54812" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          {profileError || 'Unable to load your profile.'}
        </Text>
        <Pressable style={styles.retryButton} onPress={() => dispatch(fetchProfile())}>
          <Text style={styles.retryButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const initials = `${user.name.charAt(0)}${user.surname.charAt(0)}`.toUpperCase();
  const isAdmin = user.role === 'admin';

  return (
    <View style={styles.screen}>
      <ScreenHeader onBrandPress={() => navigation.navigate('Menu')} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          <View style={styles.identityCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.identityDetails}>
              <Text style={styles.identityName}>
                {user.name} {user.surname}
              </Text>
              <Text style={styles.identityEmail}>{user.email}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{user.role.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickLinks}>
            <Pressable
              style={styles.quickLink}
              onPress={() => navigation.navigate('OrderHistory')}
            >
              <Feather name="file-text" size={16} color="#B64B22" />
              <Text style={styles.quickLinkText}>My orders</Text>
            </Pressable>
            {isAdmin ? (
              <Pressable
                style={styles.quickLink}
                onPress={() => navigation.navigate('AdminDashboard')}
              >
                <Feather name="grid" size={16} color="#B64B22" />
                <Text style={styles.quickLinkText}>Admin dashboard</Text>
              </Pressable>
            ) : (
              <Pressable
                style={styles.quickLink}
                onPress={() => navigation.navigate('Cart')}
              >
                <Feather name="shopping-cart" size={16} color="#B64B22" />
                <Text style={styles.quickLinkText}>My cart</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.sectionTitle}>Your details</Text>
          <View style={styles.nameRow}>
            <View style={styles.fieldColumn}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="First name"
              />
            </View>
            <View style={styles.fieldColumn}>
              <Text style={styles.label}>Surname</Text>
              <TextInput
                style={styles.input}
                value={surname}
                onChangeText={setSurname}
                placeholder="Surname"
              />
            </View>
          </View>

          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Contact number</Text>
          <TextInput
            style={styles.input}
            value={contactNumber}
            onChangeText={setContactNumber}
            placeholder="Contact number"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Delivery address</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            value={address}
            onChangeText={setAddress}
            placeholder="Delivery address"
            multiline
          />

          <View style={styles.paymentSection}>
            <Text style={styles.paymentTitle}>PAYMENT CARD</Text>
            {user.card_brand && user.card_last_four ? (
              <View style={styles.savedCard}>
                <Text style={styles.paymentText}>{user.card_brand}</Text>
                <Text style={styles.paymentDetails}>
                  Card ending in •••• {user.card_last_four}
                </Text>
              </View>
            ) : (
              <Text style={styles.paymentHint}>
                No saved card details. Payment is securely processed through
                Paystack at checkout.
              </Text>
            )}
            <Text style={styles.paymentHint}>
              Only your card brand and last four digits are stored. Full card
              details are never saved in your profile.
            </Text>
          </View>

          {profileError ? <Text style={styles.errorText}>{profileError}</Text> : null}
          {successMessage ? (
            <Text style={styles.successText}>{successMessage}</Text>
          ) : null}

          <Pressable
            style={[styles.button, profileLoading && styles.disabledButton]}
            onPress={handleUpdateProfile}
            disabled={profileLoading}
          >
            {profileLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Save changes</Text>
            )}
          </Pressable>

          <Pressable style={styles.signOutButton} onPress={handleSignOut}>
            <View style={styles.signOutContent}>
              <Feather name="log-out" size={16} color="#756A63" />
              <Text style={styles.signOutText}>Sign out</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FBF9F6',
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 30,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 760,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  identityCard: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E1DB',
    borderRadius: 19,
    padding: 12,
    marginBottom: 9,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#251A16',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontFamily: 'Georgia',
    fontWeight: '800',
    fontSize: 17,
  },
  identityDetails: {
    flex: 1,
  },
  identityName: {
    color: '#201613',
    fontFamily: 'Georgia',
    fontWeight: '700',
    fontSize: 17,
  },
  identityEmail: {
    color: '#687FA1',
    fontSize: 12,
    marginTop: 3,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    backgroundColor: '#FFF0E8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 4,
  },
  roleText: {
    color: '#B5471D',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  quickLinks: {
    flexDirection: 'row',
    marginBottom: 18,
  },
  quickLink: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E1DB',
    borderRadius: 14,
    paddingHorizontal: 10,
    marginRight: 8,
  },
  quickLinkText: {
    color: '#37251F',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#261914',
    fontFamily: 'Georgia',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldColumn: {
    flex: 1,
    marginRight: 8,
  },
  label: {
    color: '#786C65',
    fontSize: 11,
    marginBottom: 5,
    marginTop: 4,
  },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#E6DED7',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 13,
    marginBottom: 11,
    color: '#4E4039',
  },
  addressInput: {
    minHeight: 58,
    textAlignVertical: 'top',
  },
  paymentSection: {
    borderWidth: 1,
    borderColor: '#E8E1DB',
    borderRadius: 15,
    padding: 12,
    marginTop: 1,
    marginBottom: 12,
    backgroundColor: '#F9F6F3',
  },
  paymentTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7A655B',
    letterSpacing: 0.5,
    marginBottom: 9,
  },
  savedCard: {
    minHeight: 45,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E6DED7',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  paymentText: {
    color: '#493930',
    fontSize: 13,
    fontWeight: '600',
  },
  paymentDetails: {
    color: '#675A53',
    fontSize: 12,
  },
  paymentHint: {
    color: '#82766F',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 6,
  },
  button: {
    minHeight: 48,
    backgroundColor: '#C54812',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  signOutButton: {
    height: 44,
    borderWidth: 1,
    borderColor: '#E6DED7',
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    backgroundColor: '#FFFFFF',
  },
  signOutContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signOutText: {
    color: '#756A63',
    fontSize: 12,
    marginLeft: 8,
  },
  errorText: {
    color: '#C62828',
    textAlign: 'center',
    marginBottom: 10,
  },
  successText: {
    color: '#2E7D32',
    marginBottom: 12,
  },
  retryButton: {
    marginTop: 14,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#C54812',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default ProfileScreen;