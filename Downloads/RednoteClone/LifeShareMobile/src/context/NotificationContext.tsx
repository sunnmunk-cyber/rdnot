import React, { createContext, useContext, useEffect, useState, ReactNode, useRef } from 'react';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import notificationService, { NotificationSettings } from '../services/notifications';
import wsService from '../services/websocket';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface NotificationContextType {
  pushToken: string | null;
  isEnabled: boolean;
  settings: NotificationSettings;
  unreadCount: number;
  requestPermission: () => Promise<boolean>;
  updateSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
  clearBadge: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const navigation = useNavigation<NavigationProp<any>>();
  const navigationRef = useRef(navigation);
  navigationRef.current = navigation;
  
  const authContext = useAuth();
  const isAuthenticated = authContext?.isAuthenticated ?? false;
  const { showInfo } = useToast();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>({
    likes: true,
    comments: true,
    follows: true,
    messages: true,
    mentions: true,
    liveStreams: true,
    marketing: false,
  });
  const [unreadCount, setUnreadCount] = useState(0);

  // Initialize notifications when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      initializeNotifications().catch(console.error);
    }
  }, [isAuthenticated]);

  const initializeNotifications = async () => {
    // Check if already enabled
    const enabled = await notificationService.areNotificationsEnabled();
    setIsEnabled(enabled);

    if (enabled) {
      const token = await notificationService.registerForPushNotifications();
      setPushToken(token);
    }

    // Load settings
    const savedSettings = await notificationService.getSettings();
    setSettings(savedSettings);

    // Get badge count
    const badge = await notificationService.getBadgeCount();
    setUnreadCount(badge);

    // Setup listeners
    notificationService.setupListeners(
      handleNotificationReceived,
      handleNotificationResponse
    );

    // Socket Listener
    const unsubSocket = wsService.on('new_notification', (data: any) => {
      console.log('Socket Notification:', data);
      setUnreadCount(prev => prev + 1);
      
      // Show in-app toast
      if (data.message) {
        showInfo(data.message);
      } else if (data.type === 'like') {
        showInfo('Someone liked your post');
      } else if (data.type === 'follow') {
        showInfo('You have a new follower');
      } else {
        showInfo('New notification received');
      }
    });

    return () => {
      notificationService.removeListeners();
      unsubSocket();
    };
  };

  const handleNotificationReceived = (notification: Notifications.Notification) => {
    // Update unread count
    setUnreadCount((prev) => prev + 1);
  };

  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data;
    const nav = navigationRef.current as any;
    
    // Navigate based on notification type
    if (data?.type && nav) {
      switch (data.type) {
        case 'like':
        case 'comment':
          if (data.postId) {
            nav.navigate('PostDetail', { postId: data.postId });
          }
          break;
        case 'follow':
          if (data.userId) {
            nav.navigate('UserProfile', { userId: data.userId });
          }
          break;
        case 'message':
          if (data.conversationId) {
            nav.navigate('Chat', { conversationId: data.conversationId });
          }
          break;
        case 'live_stream':
          if (data.streamId) {
            nav.navigate('LiveStream', { streamId: data.streamId });
          }
          break;
        default:
          nav.navigate('Notifications');
      }
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    const token = await notificationService.registerForPushNotifications();
    if (token) {
      setPushToken(token);
      setIsEnabled(true);
      return true;
    }
    return false;
  };

  const updateSettings = async (newSettings: Partial<NotificationSettings>) => {
    await notificationService.updateSettings(newSettings);
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const clearBadge = async () => {
    await notificationService.setBadgeCount(0);
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        pushToken,
        isEnabled,
        settings,
        unreadCount,
        requestPermission,
        updateSettings,
        clearBadge,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
