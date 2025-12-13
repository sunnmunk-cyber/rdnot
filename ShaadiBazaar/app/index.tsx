import { Redirect } from 'expo-router';
import { View, ActivityIndicator, Text } from 'react-native';
import { useAuthStore } from '@/stores/auth-store';
import { useWeddingStore } from '@/stores/wedding-store';
import { useEffect } from 'react';

export default function Index() {
  const { user, loading, isInitialized: authInitialized, initialize: initializeAuth } = useAuthStore();
  const { isInitialized: weddingInitialized, initialize: initializeWedding } = useWeddingStore();

  // Initialize auth store
  useEffect(() => {
    if (!authInitialized) {
      console.log('Index: Initializing auth store');
      initializeAuth();
    }
  }, [authInitialized, initializeAuth]);

  // Initialize wedding store when user is available
  useEffect(() => {
    if (user && !weddingInitialized) {
      console.log('Index: Initializing wedding store for user:', user.id);
      initializeWedding(user.id);
    } else if (!user && !weddingInitialized) {
      console.log('Index: Initializing wedding store with demo data');
      initializeWedding();
    }
  }, [user, weddingInitialized, initializeWedding]);

  // DEVELOPMENT MODE: Skip authentication and go straight to app
  // Initialize wedding store with demo data if not initialized
  if (!weddingInitialized) {
    console.log('Index: Initializing wedding store with demo data (DEV MODE)');
    initializeWedding();
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#8B4513" />
        <Text style={{ marginTop: 10, color: '#333' }}>Loading demo data...</Text>
      </View>
    );
  }

  // Redirect to home tab (no auth required in dev mode)
  return <Redirect href="/(tabs)/home" />;
}