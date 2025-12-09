import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { OTPInput } from '../components/OTPInput';
import { useAuth, type User } from '../hooks/useAuth';
import storage from '../utils/storage';
import apiService from '../services/api';

interface LoginScreen2Props {
  navigation: any;
  route?: {
    params?: {
      phoneNumber?: string;
      countryCode?: string;
    };
  };
}

export const LoginScreen2: React.FC<LoginScreen2Props> = ({ navigation, route }) => {
  const phoneNumber = route?.params?.phoneNumber || '8121542167';
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);
  const { updateUser } = useAuth();

  const handleVerify = async () => {
    // Clear previous error
    setError('');
    
    // Validation
    if (!otp || otp.length !== 6) {
      setError('Please enter the 6-digit code');
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log('🔐 Verifying OTP:', otp, 'for phone:', phoneNumber);
      
      // Call backend API to verify OTP
      const response = await apiService.post<{ token: string; user: Partial<User> & { _id?: string } }>('/auth/verify-otp', {
        phoneNumber: phoneNumber,
        otp: otp,
      });
      
      console.log('🔐 OTP Verification Response:', response);
      
      if (response.success && response.data) {
        const { token, user: userData } = response.data;
        
        // Store JWT token
        await storage.setItem('token', token);
        await apiService.setAuthToken(token);
        
        // Create user object compatible with useAuth
        const user = {
          id: userData.id || userData._id,
          name: userData.name || `User ${phoneNumber}`,
          email: userData.email || `user+${phoneNumber}@example.com`,
          phone: userData.phone || phoneNumber,
          role: 'volunteer' as const,
          avatar: userData.avatar || 'https://via.placeholder.com/150',
        };
        
        // Store user data
        await storage.setItem('user', user);
        await updateUser(user);
        
        console.log('✅ OTP verified successfully, navigating to HomeScreen');
        
        // Show success modal
        setShowSuccessModal(true);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
        
        // Navigate to MainTabs -> HomeTab after 1.5 seconds
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setShowSuccessModal(false);
            // Navigate to MainTabs and reset the navigation stack
            navigation.reset({
              index: 0,
              routes: [{ name: 'MainTabs', params: { screen: 'HomeTab' } }],
            });
          });
        }, 1500);
      } else {
        // Wrong OTP - show error message
        const errorMessage = response.error || 'Invalid OTP. Please try again.';
        console.error('❌ OTP Verification Failed:', errorMessage);
        setError(errorMessage);
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error('❌ Error verifying OTP:', error);
      const errorMessage = error.message || 'Network error. Please check your connection.';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const handleChangePhoneNumber = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Background gradient with blur circles */}
      <View style={styles.backgroundWrapper}>
        {/* Gradient background */}
        <View style={[styles.gradientOverlay, styles.gradientTop]} />
        
        {/* Blur circles */}
        <View style={[styles.blurCircle, styles.blurCircleTopLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleTopRight]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomLeft]} />
        <View style={[styles.blurCircle, styles.blurCircleBottomRight]} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Center top: Rounded square teal icon with shield */}
          <View style={styles.logoContainer}>
            <View style={styles.logoBackground}>
              <Image 
                source={require('../assets/images/shield-icon.png')} 
                style={styles.shieldIconImage}
                resizeMode="cover"
              />
            </View>
          </View>

          {/* Heading */}
          <Text style={styles.heading}>Welcome Back</Text>

          {/* Subheading */}
          <Text style={styles.subheading}>
            Sign in to manage your volunteer activities
          </Text>

          {/* White card section */}
          <View style={styles.card}>
            {/* Verified icon in green circle */}
            <View style={styles.checkmarkContainer}>
              <View style={styles.checkmarkBackground}>
                <Icon name="check-circle" size={28} color="#FFFFFF" />
              </View>
            </View>

            {/* Title */}
            <Text style={styles.cardTitle}>Verify Your Phone</Text>

            {/* Subtitle */}
            <Text style={styles.cardSubtitle}>
              Enter the 6-digit code sent to{' '}
              <Text style={styles.phoneNumber}>{phoneNumber}</Text>
            </Text>

            {/* Helper text for test number */}
            {(phoneNumber.includes('1234567890') || phoneNumber.endsWith('1234567890')) && (
              <Text style={styles.helperText}>
                Test OTP: 123456
              </Text>
            )}

            {/* OTP input field */}
            <View style={styles.otpInputContainer}>
              <OTPInput
                value={otp}
                onChangeText={setOtp}
                length={6}
                error={error}
              />
              {error && <Text style={styles.errorText}>{error}</Text>}
            </View>

            {/* Verify & Login button */}
            <TouchableOpacity
              style={[styles.verifyButton, isLoading && styles.verifyButtonDisabled]}
              onPress={handleVerify}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isLoading ? (
                <Text style={styles.verifyButtonText}>Verifying...</Text>
              ) : (
                <>
                  <Text style={styles.verifyButtonText}>Verify & Login</Text>
                  <Text style={styles.arrowIcon}>→</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Change Phone Number */}
            <TouchableOpacity
              onPress={handleChangePhoneNumber}
              style={styles.changePhoneButton}
            >
              <Text style={styles.changePhoneText}>Change Phone Number</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom text */}
          <Text style={styles.bottomText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </ScrollView>
      </SafeAreaView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {}}
      >
        <Animated.View 
          style={[
            styles.modalOverlay,
            { opacity: fadeAnim }
          ]}
        >
          <View style={styles.successModalContent}>
            <View style={styles.successIconContainer}>
              <Icon name="check-circle" size={64} color="#0AADA8" />
            </View>
            <Text style={styles.successTitle}>Your mobile number verified successfully</Text>
          </View>
        </Animated.View>
      </Modal>
    </View>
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
    backgroundColor: '#0AADA8',
    opacity: 0.1,
  },
  blurCircleTopRight: {
    top: 50,
    right: -80,
    backgroundColor: '#0AADA8',
    opacity: 0.08,
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  blurCircleBottomLeft: {
    bottom: 100,
    left: -80,
    backgroundColor: '#0AADA8',
    opacity: 0.06,
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  blurCircleBottomRight: {
    bottom: -100,
    right: -60,
    backgroundColor: '#0AADA8',
    opacity: 0.05,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBackground: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  shieldIconImage: {
    width: 80,
    height: 80,
    borderRadius: 20,
  },
  heading: {
    fontSize: 40,
    fontWeight: '800',
    color: '#0D1821',
    textAlign: 'center',
    marginBottom: 14,
    fontFamily: 'System',
    letterSpacing: -0.8,
  },
  subheading: {
    fontSize: 18,
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 44,
    fontFamily: 'System',
    lineHeight: 26,
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 40,
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
    marginBottom: 28,
    borderWidth: 1.5,
    borderColor: '#E8F5F0',
  },
  checkmarkContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  checkmarkBackground: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#0AADA8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cardTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0D1821',
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'System',
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 32,
    fontFamily: 'System',
    lineHeight: 24,
    fontWeight: '400',
  },
  phoneNumber: {
    color: '#0AADA8',
    fontWeight: '600',
  },
  helperText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'System',
    fontStyle: 'italic',
    backgroundColor: '#F0F9F7',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  otpInputContainer: {
    marginBottom: 24,
  },
  errorText: {
    fontSize: 13,
    color: '#DC3545',
    marginTop: 10,
    textAlign: 'center',
    fontFamily: 'System',
    fontWeight: '500',
  },
  verifyButton: {
    backgroundColor: '#0AADA8',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 16,
  },
  verifyButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'System',
    marginRight: 12,
    letterSpacing: 0.5,
  },
  arrowIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  verifyButtonDisabled: {
    opacity: 0.7,
  },
  changePhoneButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  changePhoneText: {
    fontSize: 16,
    color: '#0AADA8',
    fontWeight: '700',
    fontFamily: 'System',
  },
  bottomText: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 22,
    fontFamily: 'System',
    fontWeight: '400',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0D1821',
    textAlign: 'center',
    fontFamily: 'System',
    lineHeight: 28,
  },
});

