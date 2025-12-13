import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import Colors from '@/constants/colors';
import Typography from '@/constants/typography';
import { FontWeight } from '@/types/styles';

// Enhanced Button props with strict typing
interface ButtonProps {
  /** Button text content */
  title: string;
  /** Function called when button is pressed */
  onPress: () => void | Promise<void>;
  /** Shows loading spinner when true */
  loading?: boolean;
  /** Disables button interaction when true */
  disabled?: boolean;
  /** Visual style variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  /** Button size */
  size?: 'small' | 'medium' | 'large';
  /** Optional icon render function */
  renderIcon?: () => React.ReactNode;
  /** Icon position relative to text */
  iconPosition?: 'left' | 'right';
  /** Custom container styles */
  style?: StyleProp<ViewStyle>;
  /** Custom text styles */
  textStyle?: StyleProp<TextStyle>;
  /** Accessibility label for screen readers */
  accessibilityLabel?: string;
  /** Test ID for testing */
  testID?: string;
  /** Minimum width constraint */
  minWidth?: number;
  /** Full width button */
  fullWidth?: boolean;
}

export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'medium',
  renderIcon,
  iconPosition = 'left',
  style,
  textStyle,
  accessibilityLabel,
  testID,
  minWidth,
  fullWidth = false,
}: ButtonProps) {
  const getContainerStyle = () => {
    const baseStyle: StyleProp<ViewStyle>[] = [styles.container];

    // Add variant styles
    switch (variant) {
      case 'secondary':
        baseStyle.push(styles.secondaryContainer);
        break;
      case 'outline':
        baseStyle.push(styles.outlineContainer);
        break;
      case 'ghost':
        baseStyle.push(styles.ghostContainer);
        break;
      default:
        baseStyle.push(styles.primaryContainer);
    }

    // Add size styles
    switch (size) {
      case 'small':
        baseStyle.push(styles.smallContainer);
        break;
      case 'large':
        baseStyle.push(styles.largeContainer);
        break;
    }

    // Add disabled state
    if (disabled || loading) {
      baseStyle.push(styles.disabledContainer);
    }

    // Add full width style
    if (fullWidth) {
      baseStyle.push({ width: '100%' });
    }

    // Add minimum width
    if (minWidth) {
      baseStyle.push({ minWidth });
    }

    // Add custom style
    if (style) {
      baseStyle.push(style);
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle: StyleProp<TextStyle>[] = [styles.text];

    // Add variant text styles
    switch (variant) {
      case 'secondary':
        baseStyle.push(styles.secondaryText);
        break;
      case 'outline':
        baseStyle.push(styles.outlineText);
        break;
      case 'ghost':
        baseStyle.push(styles.ghostText);
        break;
      default:
        baseStyle.push(styles.primaryText);
    }

    // Add size text styles
    switch (size) {
      case 'small':
        baseStyle.push(styles.smallText);
        break;
      case 'large':
        baseStyle.push(styles.largeText);
        break;
    }

    // Add disabled state
    if (disabled || loading) {
      baseStyle.push(styles.disabledText);
    }

    // Add custom text style
    if (textStyle) {
      baseStyle.push(textStyle);
    }

    return baseStyle;
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={variant === 'outline' ? Colors.light.primary : Colors.light.background}
          size="small"
        />
      );
    }

    const iconElement = renderIcon?.();
    return (
      <View style={styles.contentContainer}>
        {iconPosition === 'left' && iconElement}
        <Text style={getTextStyle()}>{title}</Text>
        {iconPosition === 'right' && iconElement}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={getContainerStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      testID={testID}
    >
      {renderContent()}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    padding: 12,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryContainer: {
    backgroundColor: Colors.light.primary,
  },
  secondaryContainer: {
    backgroundColor: Colors.light.secondary,
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.light.secondary,
  },
  ghostContainer: {
    backgroundColor: 'transparent',
  },
  disabledContainer: {
    opacity: 0.5,
  },
  smallContainer: {
    height: 36,
    paddingHorizontal: 16,
  },
  largeContainer: {
    height: 56,
    paddingHorizontal: 24,
  },
  text: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
  },
  primaryText: {
    color: Colors.light.background,
  },
  secondaryText: {
    color: Colors.light.primary,
  },
  outlineText: {
    color: Colors.light.secondary,
  },
  ghostText: {
    color: Colors.light.primary,
  },
  disabledText: {
    color: Colors.light.textLight,
  },
  smallText: {
    fontSize: Typography.fontSizes.sm,
  },
  largeText: {
    fontSize: Typography.fontSizes.lg,
  },
});