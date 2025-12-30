import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function OfflineIndicator() {
  return null;
}

function OfflineIndicatorDisabled() {
  const [isOnline, setIsOnline] = useState(true);
  const translateY = useRef(new Animated.Value(-50)).current;

    useEffect(() => {
      let unsubscribe: (() => void) | undefined;
      
      // Check for forced offline mode via env var
      const forceOffline = process.env.EXPO_PUBLIC_FORCE_OFFLINE === 'true';
      if (forceOffline) {
        setIsOnline(false);
        return;
      }
      
      // Use web's navigator.onLine on web platform
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine);
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        unsubscribe = () => {
          window.removeEventListener('online', handleOnline);
          window.removeEventListener('offline', handleOffline);
        };
      }
    } else {
      // Try to use NetInfo on native platforms
      try {
        const NetInfo = require('@react-native-community/netinfo').default;
        unsubscribe = NetInfo.addEventListener((state: any) => {
          setIsOnline(state.isConnected ?? true);
        });
      } catch (e) {
        // NetInfo not available, assume online
      }
    }
    
    return () => unsubscribe?.();
  }, []);

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: isOnline ? -50 : 0,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [isOnline]);

  // Don't render anything if online
  if (isOnline) return null;

  return (
    <Animated.View 
      style={[styles.container, { transform: [{ translateY }] }]}
      accessibilityRole="alert"
      accessibilityLabel="You are offline. Some features may be unavailable."
    >
      <Ionicons name="cloud-offline" size={18} color="#fff" />
      <Text style={styles.text}>You're offline</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingTop: 40,
    zIndex: 9999,
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});
