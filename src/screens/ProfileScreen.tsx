import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuth } from '../hooks/useAuth';

interface ProfileScreenProps {
  navigation: any;
}

const { width } = Dimensions.get('window');

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, updateUser, logout } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || 'Sarah Johnson');
  const [editedEmail, setEditedEmail] = useState(user?.email || 'sarah.johnson@email.com');
  const [editedAddress, setEditedAddress] = useState('123 Community Street, Springfield, IL 62701');
  const [editedProfileImage, setEditedProfileImage] = useState<string | null>(user?.avatar || null);
  const [imageError, setImageError] = useState(false);

  // Sync state with user data when user changes
  useEffect(() => {
    if (user) {
      setEditedName(user.name || 'Sarah Johnson');
      setEditedEmail(user.email || 'sarah.johnson@email.com');
      setEditedProfileImage(user.avatar || null);
      setImageError(false);
    }
  }, [user]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleEdit = () => {
    setIsEditMode(true);
    // Initialize edit values with current user data
    setEditedName(user?.name || 'Sarah Johnson');
    setEditedEmail(user?.email || 'sarah.johnson@email.com');
    setEditedAddress('123 Community Street, Springfield, IL 62701');
    setEditedProfileImage(user?.avatar || null);
    setImageError(false);
  };

  const handleCancel = () => {
    setIsEditMode(false);
    // Reset to original values
    setEditedName(user?.name || 'Sarah Johnson');
    setEditedEmail(user?.email || 'sarah.johnson@email.com');
    setEditedAddress('123 Community Street, Springfield, IL 62701');
    setEditedProfileImage(user?.avatar || null);
    setImageError(false);
  };

  const handleSave = async () => {
    // Basic validation
    if (!editedName.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }
    if (!editedEmail.trim() || !editedEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email');
      return;
    }

    try {
      await updateUser({
        name: editedName.trim(),
        email: editedEmail.trim(),
        avatar: editedProfileImage || undefined,
      });
      setIsEditMode(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleProfileImagePress = () => {
    if (isEditMode) {
      // TODO: Implement image picker
      // For now, we'll use a placeholder or allow URL input
      Alert.alert(
        'Change Profile Picture',
        'Image picker functionality can be added with react-native-image-picker',
        [{ text: 'OK' }]
      );
    }
  };

  // Format phone number from stored user phone
  const formatPhoneNumber = (phone: string | undefined): string => {
    if (!phone) return '+1 (555) 123-4567'; // Default fallback
    
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');
    
    // Format as US phone number if it's 10 digits
    if (digits.length === 10) {
      return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    
    // If it starts with country code, format accordingly
    if (digits.length === 11 && digits.startsWith('1')) {
      const withoutCountryCode = digits.slice(1);
      return `+1 (${withoutCountryCode.slice(0, 3)}) ${withoutCountryCode.slice(3, 6)}-${withoutCountryCode.slice(6)}`;
    }
    
    // Return with + prefix if it exists, otherwise add +1
    return phone.startsWith('+') ? phone : `+1 ${phone}`;
  };

  const contactInfo = [
    {
      icon: 'phone-outline',
      label: 'Phone',
      value: formatPhoneNumber(user?.phone),
      editable: false, // Phone is not editable
    },
    {
      icon: 'email-outline',
      label: 'Email',
      value: isEditMode ? editedEmail : (user?.email || 'sarah.johnson@email.com'),
      editable: true,
    },
    {
      icon: 'map-marker-outline',
      label: 'Address',
      value: isEditMode ? editedAddress : '123 Community Street, Springfield, IL 62701',
      editable: true,
    },
    {
      icon: 'clock-outline',
      label: 'Member Since',
      value: 'August 2023',
      editable: false,
    },
  ];

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.backgroundWrapper}>
        {/* Gradient background */}
        <View style={[styles.gradientOverlay, styles.gradientTop]} />
        
        {/* Blur circles */}
        <View style={[styles.blurCircle, styles.blurCircleTopLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleTopRight]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomRight]} />
      </View>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Gradient Header */}
          <LinearGradient
            colors={['#0AADA8', '#00BFA6', '#1E88E5']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientHeader}
          >
            {/* Edit/Save/Cancel Button */}
            {!isEditMode ? (
              <TouchableOpacity
                style={styles.editButton}
                onPress={handleEdit}
                activeOpacity={0.7}
              >
                <Icon name="pencil-outline" size={20} color="#FFFFFF" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.editModeButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancel}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  activeOpacity={0.7}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            )}
          </LinearGradient>

          {/* Profile Section */}
          <View style={styles.profileSection}>
            {/* Circular Profile Placeholder */}
            <TouchableOpacity
              style={styles.profileCircleContainer}
              onPress={handleProfileImagePress}
              activeOpacity={isEditMode ? 0.7 : 1}
              disabled={!isEditMode}
            >
              {editedProfileImage && !imageError ? (
                <Image
                  source={{ uri: editedProfileImage }}
                  style={styles.profileImage}
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.profileCircle}>
                  <Icon name="account" size={60} color="#7A7A7A" />
                </View>
              )}
              {isEditMode && (
                <View style={styles.editImageOverlay}>
                  <Icon name="camera" size={20} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
            
            {/* Name */}
            {isEditMode ? (
              <TextInput
                style={styles.nameInput}
                value={editedName}
                onChangeText={setEditedName}
                placeholder="Enter name"
                placeholderTextColor="#CCCCCC"
              />
            ) : (
              <Text style={styles.profileName}>{user?.name || 'Sarah Johnson'}</Text>
            )}
          </View>

          {/* Contact Information Card */}
          <View style={styles.contactCard}>
            <Text style={styles.cardTitle}>Contact Information</Text>
            
            {contactInfo.map((item, index) => (
              <View key={index}>
                {index > 0 && <View style={styles.divider} />}
                <View style={styles.contactRow}>
                  <View style={styles.iconContainer}>
                    <Icon name={item.icon} size={22} color="#0AADA8" />
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactLabel}>{item.label}</Text>
                    {isEditMode && item.editable ? (
                      <TextInput
                        style={styles.contactInput}
                        value={item.value}
                        onChangeText={(text) => {
                          if (item.label === 'Email') {
                            setEditedEmail(text);
                          } else if (item.label === 'Address') {
                            setEditedAddress(text);
                          }
                        }}
                        placeholder={`Enter ${item.label.toLowerCase()}`}
                        placeholderTextColor="#CCCCCC"
                        multiline={item.label === 'Address'}
                      />
                    ) : (
                      <Text style={styles.contactValue}>{item.value}</Text>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Icon name="logout" size={20} color="#DC3545" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View style={styles.bottomNav}>
          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Icon name="home" size={24} color="#999999" />
            <Text style={styles.navLabel}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.navItem}
            onPress={() => navigation.navigate('TasksTab')}
          >
            <Icon name="checkbox-marked-circle-outline" size={24} color="#999999" />
            <Text style={styles.navLabel}>Tasks</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.navItem, styles.navItemActive]}
            onPress={() => navigation.navigate('ProfileTab')}
          >
            <View style={styles.navIconContainer}>
              <Icon name="account" size={24} color="#0AADA8" />
            </View>
            <Text style={styles.navLabelActive}>Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5FBF9',
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.4,
  },
  gradientTop: {
    backgroundColor: '#E0F7F3',
  },
  blurCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  blurCircleTopLeft: {
    top: -100,
    left: -100,
    backgroundColor: '#00BFA6',
    opacity: 0.1,
  },
  blurCircleTopRight: {
    top: 50,
    right: -80,
    backgroundColor: '#00BFA6',
    opacity: 0.08,
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  blurCircleBottomLeft: {
    bottom: 100,
    left: -80,
    backgroundColor: '#00BFA6',
    opacity: 0.06,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  blurCircleBottomRight: {
    bottom: -100,
    right: -60,
    backgroundColor: '#00BFA6',
    opacity: 0.05,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  gradientHeader: {
    height: 180,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    paddingTop: 16,
    paddingRight: 24,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 6,
    fontFamily: 'System',
  },
  editModeButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 12,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0AADA8',
    fontFamily: 'System',
  },
  profileSection: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: 24,
  },
  profileCircleContainer: {
    position: 'relative',
  },
  profileCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  editImageOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0AADA8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 14,
    fontFamily: 'System',
    letterSpacing: -0.2,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1E1E1E',
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    minWidth: 200,
    textAlign: 'center',
    fontFamily: 'System',
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 24,
    marginTop: 8,
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0D1821',
    marginBottom: 26,
    fontFamily: 'System',
    letterSpacing: -0.3,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F1F1',
    marginVertical: 16,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5F8F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 6,
    fontFamily: 'System',
  },
  contactValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0D1821',
    fontFamily: 'System',
    lineHeight: 26,
  },
  contactInput: {
    fontSize: 16,
    fontWeight: '400',
    color: '#1E1E1E',
    fontFamily: 'System',
    lineHeight: 22,
    paddingVertical: 4,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    minHeight: 22,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DC3545',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginHorizontal: 24,
    marginTop: 32,
  },
  logoutText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#DC3545',
    marginLeft: 8,
    fontFamily: 'System',
    letterSpacing: 0.2,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 24,
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: '#E5F8F1',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navIconContainer: {
    marginBottom: 4,
  },
  navLabel: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4,
    fontFamily: 'System',
  },
  navLabelActive: {
    fontSize: 12,
    color: '#0AADA8',
    marginTop: 4,
    fontWeight: '600',
    fontFamily: 'System',
  },
});

