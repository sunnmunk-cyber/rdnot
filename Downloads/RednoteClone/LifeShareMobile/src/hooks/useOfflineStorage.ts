import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Safe NetInfo import with fallback
let NetInfo: any = null;
try {
  NetInfo = require('@react-native-community/netinfo').default;
} catch (e) {
  console.warn('NetInfo not available');
}

interface CacheOptions {
  key: string;
  ttl?: number; // Time to live in milliseconds
}

interface CachedData<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

export function useOfflineStorage<T>(options: CacheOptions) {
  const { key, ttl = DEFAULT_TTL } = options;
  const [cachedData, setCachedData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);

  // Monitor network status
  useEffect(() => {
    if (!NetInfo) return;
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      setIsOnline(state.isConnected ?? true);
    });
    return () => unsubscribe();
  }, []);

  // Load cached data on mount
  useEffect(() => {
    loadFromCache();
  }, [key]);

  const loadFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(`@cache_${key}`);
      if (cached) {
        const parsed: CachedData<T> = JSON.parse(cached);
        const isExpired = Date.now() - parsed.timestamp > parsed.ttl;
        
        if (!isExpired) {
          setCachedData(parsed.data);
        }
      }
    } catch (error) {
      console.error('Failed to load from cache:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToCache = useCallback(async (data: T) => {
    try {
      const cacheEntry: CachedData<T> = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      await AsyncStorage.setItem(`@cache_${key}`, JSON.stringify(cacheEntry));
      setCachedData(data);
    } catch (error) {
      console.error('Failed to save to cache:', error);
    }
  }, [key, ttl]);

  const clearCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(`@cache_${key}`);
      setCachedData(null);
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }, [key]);

  const fetchWithCache = useCallback(async <R>(
    fetchFn: () => Promise<R>,
    transform?: (data: R) => T
  ): Promise<T | null> => {
    // If offline, return cached data
    if (!isOnline) {
      return cachedData;
    }

    try {
      const result = await fetchFn();
      const data = transform ? transform(result) : (result as unknown as T);
      await saveToCache(data);
      return data;
    } catch (error) {
      console.error('Fetch failed, using cache:', error);
      return cachedData;
    }
  }, [isOnline, cachedData, saveToCache]);

  return {
    cachedData,
    isLoading,
    isOnline,
    saveToCache,
    clearCache,
    fetchWithCache,
  };
}

// Utility to cache API responses
export async function cacheApiResponse<T>(key: string, data: T, ttl = DEFAULT_TTL) {
  try {
    const cacheEntry: CachedData<T> = {
      data,
      timestamp: Date.now(),
      ttl,
    };
    await AsyncStorage.setItem(`@cache_${key}`, JSON.stringify(cacheEntry));
  } catch (error) {
    console.error('Failed to cache API response:', error);
  }
}

export async function getCachedApiResponse<T>(key: string): Promise<T | null> {
  try {
    const cached = await AsyncStorage.getItem(`@cache_${key}`);
    if (cached) {
      const parsed: CachedData<T> = JSON.parse(cached);
      const isExpired = Date.now() - parsed.timestamp > parsed.ttl;
      return isExpired ? null : parsed.data;
    }
    return null;
  } catch (error) {
    console.error('Failed to get cached response:', error);
    return null;
  }
}

// Hook for checking network status
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [connectionType, setConnectionType] = useState<string | null>(null);

  useEffect(() => {
    if (!NetInfo) return;
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      setIsOnline(state.isConnected ?? true);
      setConnectionType(state.type);
    });
    return () => unsubscribe();
  }, []);

  return { isOnline, connectionType };
}
