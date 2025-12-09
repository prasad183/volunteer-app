import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhoneInput } from '../components/PhoneInput';
import { CountryPicker, Country } from '../components/CountryPicker';
import { Toast } from '../components/Toast';
import apiService from '../services/api';

interface LoginScreenProps {
  navigation: any;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [selectedCountry, setSelectedCountry] = useState<Country>({
    code: 'US',
    dialCode: '+1',
    name: 'United States',
    flag: '🇺🇸',
  });
  const [isCountryPickerVisible, setIsCountryPickerVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    // Clear previous error
    setError('');
    
    // Get the phone number (remove any non-digit characters for validation)
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    
    // Validation - check if phone number has at least 7 digits
    if (!phoneNumber || phoneNumber.trim().length === 0) {
      setError('Please enter your phone number');
      return;
    }
    
    if (digitsOnly.length < 7) {
      setError('Please enter a valid phone number (at least 7 digits)');
      return;
    }
    
    // Use country code if phone number doesn't start with +, otherwise use the entered number
    let finalPhoneNumber = digitsOnly;
    let finalCountryCode = '';
    
    // If phone number starts with +, it's already in international format
    if (phoneNumber.trim().startsWith('+')) {
      finalPhoneNumber = phoneNumber.trim().replace(/\D/g, '');
      finalCountryCode = '';
    } else {
      // Combine country code with phone number
      const countryCodeDigits = selectedCountry.dialCode.replace(/\D/g, '');
      finalPhoneNumber = countryCodeDigits + digitsOnly;
      finalCountryCode = selectedCountry.dialCode;
    }
    
    setIsLoading(true);
    
    try {
      console.log('📱 Sending OTP request for:', finalPhoneNumber);
      
      // Call backend API to send OTP
      const response = await apiService.post('/auth/send-otp', {
        phoneNumber: finalPhoneNumber,
      });
      
      console.log('📱 OTP Response:', JSON.stringify(response, null, 2));
      
      // Check if response is successful
      // Response structure: { success: true, data: { success: true, message: "...", otp: "..." } }
      if (response.success) {
        // Verify the data exists
        const responseData = response.data as any;
        if (responseData && (responseData.success !== false)) {
          // Clear any previous errors
          setError('');
          // Show success toast
          setToastMessage('OTP sent to your number successfully.');
          setToastType('success');
          setShowToast(true);
          
          console.log('✅ OTP sent successfully, navigating to LoginScreen2');
          console.log('📱 Phone number:', finalPhoneNumber);
          
          // Navigate to OTP verification screen immediately
          try {
            navigation.navigate('LoginScreen2', {
              phoneNumber: finalPhoneNumber,
              countryCode: finalCountryCode,
            });
            console.log('✅ Navigation successful');
          } catch (navError) {
            console.error('❌ Navigation error:', navError);
            setError('Navigation failed. Please try again.');
            setToastMessage('Navigation failed. Please try again.');
            setToastType('error');
            setShowToast(true);
          }
          setIsLoading(false);
        } else {
          // Response success but data indicates failure
          const errorMessage = (responseData?.message as string) || response.error || 'Failed to send OTP. Please try again.';
          console.error('❌ OTP Error (data failure):', errorMessage);
          setError(errorMessage);
          setToastMessage(errorMessage);
          setToastType('error');
          setShowToast(true);
          setIsLoading(false);
        }
      } else {
        const errorMessage = response.error || 'Failed to send OTP. Please try again.';
        console.error('❌ OTP Error (response failure):', errorMessage);
        setError(errorMessage);
        setToastMessage(errorMessage);
        setToastType('error');
        setShowToast(true);
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error('❌ Error sending OTP:', error);
      const errorMessage = 'Cannot connect to server. Please make sure the backend is running on port 5000.';
      setError(errorMessage);
      setToastMessage(errorMessage);
      setToastType('error');
      setShowToast(true);
      setIsLoading(false);
    }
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
        <KeyboardAvoidingView
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
          enabled={Platform.OS === 'ios'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            showsVerticalScrollIndicator={false}
            bounces={false}
            nestedScrollEnabled={true}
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
            {/* Teal circular icon with phone */}
            <View style={styles.phoneIconContainer}>
              <Text style={styles.phoneIcon}>📱</Text>
            </View>

            {/* Title */}
            <Text style={styles.cardTitle}>Enter Phone Number</Text>

            {/* Subtitle */}
            <Text style={styles.cardSubtitle}>
              We'll send you a verification code
            </Text>

            {/* Helper text */}
            <Text style={styles.helperText}>
              Enter any phone number (e.g., 1234567890 or +1234567890)
            </Text>

            {/* Phone input field */}
            <View style={styles.phoneInputContainer}>
              <PhoneInput
                value={phoneNumber}
                onChangeText={(text) => {
                  setPhoneNumber(text);
                  // Clear error when user starts typing
                  if (error) {
                    setError('');
                    setShowToast(false);
                  }
                }}
                country={selectedCountry}
                onCountryCodePress={() => {
                  console.log('Opening country picker');
                  setIsCountryPickerVisible(true);
                }}
                error={error && (error.includes('phone number') || error.includes('Please enter')) ? error : ''}
                isCountryPickerVisible={isCountryPickerVisible}
              />
            </View>
            
            {/* Error message display - only for network/server errors, not validation errors */}
            {error && !error.includes('phone number') && !error.includes('Please enter') ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Send OTP button */}
            <TouchableOpacity
              style={[styles.sendOTPButton, isLoading && styles.sendOTPButtonDisabled]}
              onPress={handleSendOTP}
              activeOpacity={0.8}
              disabled={isLoading}
            >
              {isLoading ? (
                <Text style={styles.sendOTPButtonText}>Sending...</Text>
              ) : (
                <>
                  <Text style={styles.sendOTPButtonText}>Send OTP</Text>
                  <Text style={styles.arrowIcon}>→</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Bottom text */}
          <Text style={styles.bottomText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      
      {/* Country Picker Modal */}
      <CountryPicker
        visible={isCountryPickerVisible}
        onClose={() => {
          console.log('Closing country picker');
          setIsCountryPickerVisible(false);
        }}
        onSelect={(country) => {
          console.log('Country selected:', country);
          setSelectedCountry(country);
          setIsCountryPickerVisible(false);
        }}
        selectedCountry={selectedCountry}
      />
      
      {/* Toast for success/error messages */}
      <Toast
        visible={showToast}
        message={toastMessage}
        type={toastType}
        duration={4000}
        onHide={() => setShowToast(false)}
      />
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
  keyboardAvoidingView: {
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
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  shieldIcon: {
    // Vector icon styling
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
  phoneIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#0AADA8',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 24,
    shadowColor: '#0AADA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  phoneIcon: {
    fontSize: 28,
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
    marginBottom: 12,
    fontFamily: 'System',
    lineHeight: 24,
    fontWeight: '400',
  },
  helperText: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'System',
    fontStyle: 'italic',
  },
  phoneInputContainer: {
    marginBottom: 12,
  },
  errorContainer: {
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  errorText: {
    fontSize: 14,
    color: '#DC3545',
    textAlign: 'center',
    fontFamily: 'System',
    fontWeight: '500',
  },
  sendOTPButton: {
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
  },
  sendOTPButtonText: {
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
  sendOTPButtonDisabled: {
    opacity: 0.7,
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
});
