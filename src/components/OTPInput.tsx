import React, { useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';

interface OTPInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  length?: number;
  error?: string;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  value,
  onChangeText,
  length = 6,
  error,
}) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChangeText = (text: string, index: number) => {
    // Only allow digits
    const digit = text.replace(/\D/g, '').slice(0, 1);
    const newValue = value.split('');
    newValue[index] = digit;
    const updatedValue = newValue.join('').slice(0, length);
    onChangeText(updatedValue);

    // Auto-focus next input
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const renderDigits = () => {
    const digits = value.split('');
    const emptyDigits = Array(length - digits.length).fill('');

    return (
      <View style={styles.digitsContainer}>
        {(digits.concat(emptyDigits) as string[]).map((digit, index) => (
          <View
            key={index}
            style={[
              styles.digitBox,
              digit && styles.digitBoxFilled,
              error && styles.digitBoxError,
            ]}
          >
            <TextInput
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              style={styles.digitInput}
              value={digit}
              onChangeText={(text) => handleChangeText(text, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderDigits()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  digitsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  digitBox: {
    flex: 1,
    height: 56,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 52,
  },
  digitBoxFilled: {
    borderColor: '#0AADA8',
  },
  digitBoxError: {
    borderColor: '#DC3545',
  },
  digitInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
    fontFamily: 'System',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
});

