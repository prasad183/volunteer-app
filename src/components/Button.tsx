import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors } from '../utils/colors';
import { typography } from '../utils/typography';
import spacing from '../utils/spacing';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
}) => {
  const getButtonStyles = (): ViewStyle => {
    const baseStyles: ViewStyle = {
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    };

    // Size styles
    switch (size) {
      case 'small':
        baseStyles.paddingVertical = spacing.sm;
        baseStyles.paddingHorizontal = spacing.md;
        break;
      case 'large':
        baseStyles.paddingVertical = spacing.md;
        baseStyles.paddingHorizontal = spacing.xl;
        break;
      default:
        baseStyles.paddingVertical = spacing.sm + spacing.xs;
        baseStyles.paddingHorizontal = spacing.lg;
    }

    // Variant styles
    switch (variant) {
      case 'secondary':
        baseStyles.backgroundColor = colors.secondary;
        break;
      case 'outline':
        baseStyles.backgroundColor = 'transparent';
        baseStyles.borderWidth = 1;
        baseStyles.borderColor = colors.primary;
        break;
      default:
        baseStyles.backgroundColor = colors.primary;
    }

    // Disabled styles
    if (disabled) {
      baseStyles.opacity = 0.5;
    }

    return baseStyles;
  };

  const getTextStyles = (): TextStyle => {
    const baseStyles: TextStyle = typography.button;

    switch (variant) {
      case 'outline':
        baseStyles.color = colors.primary;
        break;
      default:
        baseStyles.color = '#FFFFFF';
    }

    return baseStyles;
  };

  return (
    <TouchableOpacity
      style={[getButtonStyles(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading && <ActivityIndicator color="#FFFFFF" style={{ marginRight: spacing.xs }} />}
      <Text style={getTextStyles()}>{title}</Text>
    </TouchableOpacity>
  );
};

