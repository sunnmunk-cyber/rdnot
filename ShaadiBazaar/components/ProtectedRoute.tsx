import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '@/stores/auth-store';
import LoadingScreen from './LoadingScreen';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';
    
    if (!user && !inAuthGroup) {
      // Redirect to the sign-in page if not signed in
      router.replace('/auth/login');
    } else if (user && inAuthGroup) {
      // Redirect to the home page if signed in
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  return <>{children}</>;
} 