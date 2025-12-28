import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useOfflineStorage, cacheApiResponse, getCachedApiResponse } from '../../src/hooks/useOfflineStorage';

describe('useOfflineStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('returns null cachedData initially', async () => {
    const { result } = renderHook(() => 
      useOfflineStorage({ key: 'test-key' })
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.cachedData).toBeNull();
  });

  it('saves data to cache', async () => {
    const { result } = renderHook(() => 
      useOfflineStorage<string>({ key: 'test-key' })
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.saveToCache('test-data');
    });

    expect(result.current.cachedData).toBe('test-data');
  });

  it('clears cache', async () => {
    const { result } = renderHook(() => 
      useOfflineStorage<string>({ key: 'test-key' })
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.saveToCache('test-data');
    });

    expect(result.current.cachedData).toBe('test-data');

    await act(async () => {
      await result.current.clearCache();
    });

    expect(result.current.cachedData).toBeNull();
  });

  it('loads cached data on mount', async () => {
    // Pre-populate cache
    const cacheEntry = {
      data: 'cached-value',
      timestamp: Date.now(),
      ttl: 300000,
    };
    await AsyncStorage.setItem('@cache_preloaded', JSON.stringify(cacheEntry));

    const { result } = renderHook(() => 
      useOfflineStorage<string>({ key: 'preloaded' })
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.cachedData).toBe('cached-value');
  });

  it('returns null for expired cache', async () => {
    // Pre-populate with expired cache
    const cacheEntry = {
      data: 'expired-value',
      timestamp: Date.now() - 600000, // 10 minutes ago
      ttl: 300000, // 5 minute TTL
    };
    await AsyncStorage.setItem('@cache_expired', JSON.stringify(cacheEntry));

    const { result } = renderHook(() => 
      useOfflineStorage<string>({ key: 'expired' })
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.cachedData).toBeNull();
  });
});

describe('cacheApiResponse', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('caches API response', async () => {
    await cacheApiResponse('api-test', { id: 1, name: 'Test' });

    const cached = await AsyncStorage.getItem('@cache_api-test');
    expect(cached).toBeTruthy();
    
    const parsed = JSON.parse(cached!);
    expect(parsed.data).toEqual({ id: 1, name: 'Test' });
  });
});

describe('getCachedApiResponse', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns cached response', async () => {
    const cacheEntry = {
      data: { id: 1, name: 'Test' },
      timestamp: Date.now(),
      ttl: 300000,
    };
    await AsyncStorage.setItem('@cache_get-test', JSON.stringify(cacheEntry));

    const result = await getCachedApiResponse<{ id: number; name: string }>('get-test');
    expect(result).toEqual({ id: 1, name: 'Test' });
  });

  it('returns null for non-existent cache', async () => {
    const result = await getCachedApiResponse('non-existent');
    expect(result).toBeNull();
  });

  it('returns null for expired cache', async () => {
    const cacheEntry = {
      data: { id: 1 },
      timestamp: Date.now() - 600000,
      ttl: 300000,
    };
    await AsyncStorage.setItem('@cache_expired-api', JSON.stringify(cacheEntry));

    const result = await getCachedApiResponse('expired-api');
    expect(result).toBeNull();
  });
});
