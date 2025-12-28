import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: ToastType;
  duration?: number;
  onHide: () => void;
  action?: {
    label: string;
    onPress: () => void;
  };
}

const toastConfig = {
  success: { icon: 'checkmark-circle', color: '#34C759', bg: 'rgba(52, 199, 89, 0.15)' },
  error: { icon: 'close-circle', color: '#FF3B30', bg: 'rgba(255, 59, 48, 0.15)' },
  warning: { icon: 'warning', color: '#FF9500', bg: 'rgba(255, 149, 0, 0.15)' },
  info: { icon: 'information-circle', color: '#007AFF', bg: 'rgba(0, 122, 255, 0.15)' },
};

export default function Toast({ 
  visible, 
  message, 
  type = 'info', 
  duration = 3000, 
  onHide,
  action 
}: ToastProps) {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onHide());
  };

  if (!visible) return null;

  const config = toastConfig[type];

  return (
    <Animated.View 
      style={[
        styles.container, 
        { transform: [{ translateY }], opacity, backgroundColor: config.bg }
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Ionicons name={config.icon as any} size={22} color={config.color} />
      <Text style={[styles.message, { color: config.color }]} numberOfLines={2}>
        {message}
      </Text>
      {action && (
        <TouchableOpacity 
          onPress={() => { action.onPress(); hideToast(); }}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <Text style={[styles.actionText, { color: config.color }]}>{action.label}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity 
        onPress={hideToast} 
        style={styles.closeButton}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
      >
        <Ionicons name="close" size={18} color={config.color} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    zIndex: 9999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  message: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  closeButton: {
    padding: 4,
  },
});
