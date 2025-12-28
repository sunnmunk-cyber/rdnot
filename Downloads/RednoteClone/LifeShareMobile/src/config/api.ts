import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

// 1. Environment Variable (Best Practice)
// 2. Expo Config (app.json "extra")
// 3. Auto-detection (Fallback for dev)
const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL;
const EXPO_API_URL = Constants.expoConfig?.extra?.apiUrl;

// Get the local network IP for development
const DEV_HOST = Platform.select({
  android: '10.0.2.2', // Android emulator localhost
  ios: 'localhost',    // iOS simulator
  default: 'localhost',
});

// For physical devices, use your machine's local IP
const PHYSICAL_DEVICE_HOST = '192.168.1.4';

// Detect if running on physical device vs emulator/simulator
const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;
const isPhysicalDevice = !isDev || Platform.OS === 'web' || 
  (Platform.OS === 'android' && !Constants.isDevice) ||
  (Platform.OS === 'ios' && Constants.isDevice);

// Determine the final Base URL
let BASE_URL = ENV_API_URL || EXPO_API_URL;

if (!BASE_URL) {
  const API_HOST = isPhysicalDevice ? PHYSICAL_DEVICE_HOST : DEV_HOST;
  const API_PORT = Constants.expoConfig?.extra?.apiPort || '5000';
  BASE_URL = `http://${API_HOST}:${API_PORT}`;
}

export const API_URL = BASE_URL;

// Create Axios Instance
export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000, // Increased timeout for slower mobile networks
  headers: {
    'Content-Type': 'application/json',
  },
});

const AUTH_TOKEN_KEY = 'auth_token';
let memoryToken: string | null = null;

// Abstract Storage implementation
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        return typeof window !== 'undefined' && window.localStorage 
          ? localStorage.getItem(key) 
          : null;
      }
      return await SecureStore.getItemAsync(key);
    } catch (e) {
      console.warn('Storage getItem error:', e);
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(key, value);
        }
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      console.warn('Storage setItem error:', e);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.removeItem(key);
        }
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      console.warn('Storage removeItem error:', e);
    }
  },
};

export const setAuthToken = async (token: string | null) => {
  memoryToken = token;
  if (token) {
    await storage.setItem(AUTH_TOKEN_KEY, token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    await storage.removeItem(AUTH_TOKEN_KEY);
    delete api.defaults.headers.common['Authorization'];
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  if (memoryToken) return memoryToken;
  return await storage.getItem(AUTH_TOKEN_KEY);
};

export const initializeAuth = async () => {
  try {
    // Add timeout to prevent hanging on splash screen
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
    const tokenPromise = getAuthToken();
    
    const token = await Promise.race([tokenPromise, timeoutPromise]);
    if (token) {
      memoryToken = token;
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    return token;
  } catch (e) {
    console.warn('Auth init error:', e);
    return null;
  }
};

// Response Interceptor for global error logging/handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access (logout user)
      setAuthToken(null);
    }
    return Promise.reject(error);
  }
);
