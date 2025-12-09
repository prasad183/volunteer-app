import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Country } from './CountryPicker';

interface PhoneInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  country?: Country;
  onCountryCodePress?: () => void;
  error?: string;
  isCountryPickerVisible?: boolean;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChangeText,
  country,
  onCountryCodePress,
  error,
  isCountryPickerVisible = false,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  
  const defaultCountry: Country = {
    code: 'US',
    dialCode: '+1',
    name: 'United States',
    flag: '🇺🇸',
  };
  
  const selectedCountry = country || defaultCountry;
  const wasFocusedRef = useRef(false);

  // Restore focus after country selection if input was focused
  useEffect(() => {
    if (!isCountryPickerVisible && wasFocusedRef.current && !isFocused && inputRef.current) {
      // Small delay to ensure modal is fully closed
      const timer = setTimeout(() => {
        if (inputRef.current && wasFocusedRef.current) {
          inputRef.current.focus();
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isCountryPickerVisible, isFocused]);

  const handleChangeText = (text: string) => {
    // Allow users to enter phone number in any format
    // Just pass through the text - no forced formatting
    onChangeText(text);
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          error && styles.inputContainerError,
        ]}
        collapsable={false}
      >
        {/* Country Code Selector */}
        {onCountryCodePress ? (
          <TouchableOpacity
            onPress={() => {
              console.log('Country code pressed');
              onCountryCodePress();
            }}
            style={styles.countryCodeSection}
            activeOpacity={0.7}
            hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
            delayPressIn={0}
            delayPressOut={0}
            disabled={false}
          >
            <View style={styles.flagContainer} pointerEvents="none">
              <Text style={styles.flagEmoji}>{selectedCountry.flag}</Text>
            </View>
            
            <View style={styles.countryCodeContainer} pointerEvents="none">
              <Text style={styles.countryCode}>{selectedCountry.dialCode}</Text>
              <Icon name="chevron-down" size={14} color="#00BFA6" style={styles.dropdownIcon} />
            </View>
          </TouchableOpacity>
        ) : (
          <>
            <View style={styles.flagContainer}>
              <Text style={styles.flagEmoji}>{selectedCountry.flag}</Text>
            </View>
            <View style={styles.countryCodeContainer}>
              <Text style={styles.countryCode}>{selectedCountry.dialCode}</Text>
            </View>
          </>
        )}

        <View style={styles.divider} />

        <View style={styles.inputWrapper} pointerEvents="box-none">
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={value}
            onChangeText={handleChangeText}
            keyboardType="phone-pad"
            onFocus={() => {
              setIsFocused(true);
              wasFocusedRef.current = true;
            }}
            onBlur={() => {
              setIsFocused(false);
              // Only clear if modal is not opening
              setTimeout(() => {
                if (!isCountryPickerVisible) {
                  wasFocusedRef.current = false;
                }
              }, 200);
            }}
            placeholder="Enter your phone number"
            placeholderTextColor="#999"
            maxLength={20}
            editable={true}
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="done"
            blurOnSubmit={false}
            autoFocus={false}
            {...textInputProps}
          />
        </View>
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    minHeight: 56,
    paddingVertical: 8,
    position: 'relative',
  },
  inputContainerFocused: {
    borderColor: '#00BFA6',
    shadowColor: '#00BFA6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainerError: {
    borderColor: '#DC3545',
  },
  countryCodeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 8,
    borderRadius: 8,
    paddingVertical: 4,
    paddingLeft: 4,
    flexShrink: 0,
    opacity: 1,
    minWidth: 75,
    backgroundColor: 'transparent',
  },
  flagContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 4,
  },
  flagEmoji: {
    fontSize: 20,
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    paddingVertical: 4,
    paddingRight: 4,
  },
  countryCode: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    marginRight: 6,
    fontFamily: 'System',
  },
  dropdownIcon: {
    marginLeft: 2,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#E0E0E0',
    marginRight: 12,
    marginLeft: 0,
  },
  inputWrapper: {
    flex: 1,
    minHeight: 40,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 8,
    paddingHorizontal: 0,
    fontFamily: 'System',
    minHeight: 40,
    margin: 0,
  },
  errorText: {
    fontSize: 12,
    color: '#DC3545',
    marginTop: 4,
    marginLeft: 12,
  },
});

