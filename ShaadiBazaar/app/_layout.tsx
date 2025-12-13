import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/stores/auth-store';
import { useWeddingStore } from '@/stores/wedding-store';
import { View, Platform, TouchableOpacity } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import IconWrapper from '@/components/IconWrapper';

export default function RootLayout() {
  const { initialize } = useAuthStore();
  const { loadVendors } = useWeddingStore();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Initialize auth state and load vendors
    const initializeApp = async () => {
      try {
        await initialize();
        await loadVendors();
        console.log('App initialized - vendors loaded');
      } catch (error) {
        console.error('App initialization error:', error);
      }
    };
    
    initializeApp();
  }, [initialize, loadVendors]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingTop: Platform.OS === 'ios' ? insets.top : 0 }}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: true,
            headerLeft: Platform.OS === 'ios' ? undefined : () => null,
            animation: 'slide_from_right',
            headerStyle: {
              backgroundColor: '#001F3F',
            },
            headerTitleStyle: {
              color: '#fff',
            },
            headerTintColor: '#fff',
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
              animation: 'none',
            }}
          />
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
              animation: 'none',
            }}
          />
          <Stack.Screen
            name="auth"
            options={{
              headerShown: false,
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="vendor"
            options={{
              animation: 'slide_from_right',
              headerLeft: () => (
                <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 8 }}>
                  <IconWrapper icon={ChevronLeft} size={24} color="#FFFFFF" />
                </TouchableOpacity>
              ),
            }}
          />
          <Stack.Screen
            name="favorites"
            options={{
              title: 'My Favorites',
              animation: 'slide_from_right',
              headerLeft: () => (
                <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 8 }}>
                  <IconWrapper icon={ChevronLeft} size={24} color="#FFFFFF" />
                </TouchableOpacity>
              ),
            }}
          />
          <Stack.Screen
            name="inspiration"
            options={{
              title: 'Wedding Inspiration',
              animation: 'slide_from_right',
              headerLeft: () => (
                <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 8 }}>
                  <IconWrapper icon={ChevronLeft} size={24} color="#FFFFFF" />
                </TouchableOpacity>
              ),
            }}
          />
          <Stack.Screen
            name="booking"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
        </Stack>
      </View>
    </GestureHandlerRootView>
  );
}
