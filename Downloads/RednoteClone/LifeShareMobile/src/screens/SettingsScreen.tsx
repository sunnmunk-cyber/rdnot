import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import NotificationPermissionModal from '../components/NotificationPermissionModal';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();
  const { isEnabled, settings, updateSettings, requestPermission } = useNotifications();
  const { theme, isDark, setTheme, colors: themeColors } = useTheme();
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const handleNotificationToggle = async (key: string, value: boolean) => {
    if (!isEnabled && value) {
      setShowNotificationModal(true);
      return;
    }
    await updateSettings({ [key]: value });
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const settingsGroups = [
    {
      title: 'Security & Access',
      items: [
        { icon: 'shield-checkmark-outline', label: 'Login Protection', type: 'link', screen: 'SecuritySettings' },
        { icon: 'lock-closed-outline', label: 'Privacy Controls', type: 'link', screen: 'PrivacyControls' },
        { icon: 'location-outline', label: 'Delivery Address', type: 'link', screen: 'AddressBook' },
        { icon: 'options-outline', label: 'Feed Tuning', type: 'link', screen: 'FeedTuning' },
      ],
    },
    {
      title: 'App Experience',
      items: [
        { icon: 'settings-outline', label: 'App Basics', type: 'link', screen: 'AppBasics' },
        { icon: 'notifications-outline', label: 'Notifications', type: 'link', screen: 'NotificationSettings' },
        { icon: 'trash-outline', label: 'Optimize Storage', type: 'link', onPress: () => Alert.alert('Success', 'Storage Optimized') },
        { icon: 'information-circle-outline', label: 'Platform Info', type: 'link', screen: 'PlatformInfo' },
      ],
    },
    {
      title: 'Session',
      items: [
        { icon: 'people-outline', label: 'Accounts', type: 'link', screen: 'SwitchAccount' },
      ],
    },
  ];

  const renderItem = (item: any) => (
    <TouchableOpacity
      key={item.label}
      style={styles.settingItem}
      onPress={() => {
        if (item.onPress) {
          item.onPress();
        } else if (item.screen) {
          navigation.navigate(item.screen);
        }
      }}
      disabled={item.type === 'toggle'}
      accessibilityRole={item.type === 'toggle' ? undefined : 'button'}
      accessibilityLabel={item.label}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={item.icon} size={22} color={colors.text} />
        <Text style={styles.settingLabel}>{item.label}</Text>
      </View>
      {item.type === 'toggle' ? (
        <Switch
          value={item.value}
          onValueChange={(value) => {
            if (item.key === 'enabled') {
              if (value) setShowNotificationModal(true);
            } else if (item.key === 'darkMode') {
              setTheme(value ? 'dark' : 'light');
            } else if (item.key) {
              handleNotificationToggle(item.key, value);
            }
          }}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
          disabled={item.key !== 'enabled' && item.key !== 'darkMode' && !isEnabled}
          accessibilityRole="switch"
          accessibilityLabel={`${item.label} ${item.value ? 'enabled' : 'disabled'}`}
        />
      ) : (
        <View style={styles.settingRight}>
          {item.value && <Text style={styles.settingValue}>{item.value}</Text>}
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {settingsGroups.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.groupContent}>
              {group.items.map(renderItem)}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>

      <NotificationPermissionModal
        visible={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        onPermissionGranted={requestPermission}
      />

      {/* Theme Selection Modal */}
      {showThemeModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.themeModal}>
            <Text style={styles.themeModalTitle}>Choose Theme</Text>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.themeOption, theme === mode && styles.themeOptionActive]}
                onPress={() => {
                  setTheme(mode);
                  setShowThemeModal(false);
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: theme === mode }}
              >
                <Ionicons 
                  name={mode === 'light' ? 'sunny-outline' : mode === 'dark' ? 'moon-outline' : 'phone-portrait-outline'} 
                  size={22} 
                  color={theme === mode ? colors.primary : colors.text} 
                />
                <Text style={[styles.themeOptionText, theme === mode && styles.themeOptionTextActive]}>
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
                {theme === mode && (
                  <Ionicons name="checkmark" size={22} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity 
              style={styles.themeModalClose} 
              onPress={() => setShowThemeModal(false)}
              accessibilityRole="button"
              accessibilityLabel="Close theme selection"
            >
              <Text style={styles.themeModalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  group: {
    marginTop: 16,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  groupContent: {
    backgroundColor: colors.card,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    color: colors.textMuted,
    marginRight: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    padding: 16,
    marginTop: 24,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  logoutText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  version: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 24,
    marginBottom: 32,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  themeModal: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxWidth: 320,
  },
  themeModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: colors.background,
  },
  themeOptionActive: {
    backgroundColor: `${colors.primary}15`,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  themeOptionText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  themeOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  themeModalClose: {
    marginTop: 8,
    padding: 14,
    alignItems: 'center',
  },
  themeModalCloseText: {
    color: colors.textMuted,
    fontSize: 16,
  },
});
