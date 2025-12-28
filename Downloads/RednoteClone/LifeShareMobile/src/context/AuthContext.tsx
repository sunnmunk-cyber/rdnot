import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, setCurrentUserId } from '../services/api';
import { initializeAuth, setAuthToken, getAuthToken } from '../config/api';
import wsService from '../services/websocket';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth on app start
  useEffect(() => {
    const init = async () => {
      try {
        const token = await initializeAuth();
        if (token) {
          await refreshUser();
        }
      } catch (error) {
        console.error('Auth init error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const refreshUser = async () => {
    try {
      const response = await authApi.getMe();
      const userData = response.data;
      setUser(userData);
      setCurrentUserId(userData.id);
      wsService.connect(userData.id);
    } catch (error) {
      console.error('Failed to refresh user:', error);
      setUser(null);
      setCurrentUserId(null);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);
      const { session, user: userData } = response.data;
      
      if (session?.access_token) {
        await setAuthToken(session.access_token);
      }
      
      setUser(userData);
      setCurrentUserId(userData.id);
      wsService.connect(userData.id);
      
      return { success: true };
    } catch (error: any) {
      const message = error.response?.data?.error || 'Login failed';
      return { success: false, error: message };
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      const response = await authApi.register({ username, email, password });
      const { session, user: userData } = response.data;
      
      if (session?.access_token) {
        await setAuthToken(session.access_token);
      }
      
      setUser(userData);
      setCurrentUserId(userData.id);
      wsService.connect(userData.id);
      
      return { success: true };
    } catch (error: any) {
      const message = error.response?.data?.error || 'Registration failed';
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      wsService.disconnect();
      await setAuthToken(null);
      setUser(null);
      setCurrentUserId(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
