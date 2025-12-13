import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Settings,
  Heart,
  Users,
  HelpCircle,
  LogOut,
  ChevronRight,
  Edit,
  Eye,
  Bell,
  Crown,
  Home,
  BarChart3,
  MessageCircle,
  Lock,
  Sparkles,
  CheckCircle,
  TrendingUp,
} from 'lucide-react-native';

import Colors from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing } from '../../constants/spacing';
import { useAppStore } from '../../store/useAppStore';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  useAppStore();

  const currentUser = {
    id: 'user-1',
    name: 'Priya Sharma',
    age: 26,
    city: 'Mumbai',
    state: 'Maharashtra',
    occupation: 'Software Engineer',
    profileViews: 1247,
    likesReceived: 89,
    matches: 18,
    isVerified: true,
    isPremium: true,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            console.log('User logged out');
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            console.log('Account deletion requested');
          },
        },
      ]
    );
  };

  const quickActions = [
    {
      icon: TrendingUp,
      label: 'Boost Profile',
      color: Colors.light.primary,
      onPress: () => console.log('Boost profile'),
    },
    {
      icon: Heart,
      label: 'Who Liked Me',
      color: Colors.light.error,
      onPress: () => console.log('Who liked me'),
    },
    {
      icon: Users,
      label: 'My Matches',
      color: Colors.light.success,
      onPress: () => router.push('/search' as any),
    },
  ];

  const navigationLinks = [
    {
      icon: Settings,
      label: 'Settings & Preferences',
      description: 'General app settings',
      path: '/settings',
      color: Colors.light.textMuted,
    },
    {
      icon: Lock,
      label: 'Privacy Settings',
      description: 'Control profile visibility',
      path: '/privacy-settings',
      color: Colors.light.primary,
    },
    {
      icon: Sparkles,
      label: 'Horoscope Requests',
      description: 'Manage horoscope requests',
      path: '/horoscope-requests',
      color: Colors.light.secondary,
    },
    {
      icon: Eye,
      label: 'Horoscope Privacy',
      description: 'Control horoscope visibility',
      path: '/horoscope-privacy-settings',
      color: Colors.light.primary,
    },
    {
      icon: Bell,
      label: 'Notifications',
      description: 'Manage notifications',
      path: '/settings/notifications',
      color: Colors.light.primary,
    },
    {
      icon: Crown,
      label: 'Subscription',
      description: 'Upgrade to premium',
      path: '/subscription',
      color: Colors.light.secondary,
    },
    {
      icon: Home,
      label: 'Family Information',
      description: 'View and edit family details',
      path: '/family',
      color: Colors.light.success,
    },
    {
      icon: BarChart3,
      label: 'Activity Analytics',
      description: 'View profile statistics',
      path: '/activity/analytics',
      color: Colors.light.primary,
    },
    {
      icon: Heart,
      label: 'Profile Interactions',
      description: 'View interaction history',
      path: '/activity/profile-interactions',
      color: Colors.light.error,
    },
    {
      icon: MessageCircle,
      label: 'Messages',
      description: 'Access your conversations',
      path: '/messages',
      color: Colors.light.primary,
    },
    {
      icon: HelpCircle,
      label: 'Help & Support',
      description: 'Get help and contact support',
      path: '/help-support',
      color: Colors.light.textMuted,
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: currentUser.image }}
              style={styles.profileImage}
            />
            {currentUser.isVerified && (
              <View style={styles.verifiedBadge}>
                <CheckCircle size={20} color="#FFFFFF" fill={Colors.light.success} />
              </View>
            )}
            {currentUser.isPremium && (
              <View style={styles.premiumBadge}>
                <Crown size={16} color={Colors.light.secondary} fill={Colors.light.secondary} />
              </View>
            )}
          </View>

          <Text style={styles.profileName}>{currentUser.name}</Text>
          <Text style={styles.profileDetails}>
            {currentUser.age} years • {currentUser.city}, {currentUser.state}
          </Text>
          <Text style={styles.profileOccupation}>{currentUser.occupation}</Text>
          <Text style={styles.profileId}>ID: {currentUser.id}</Text>

          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => console.log('Edit profile')}
          >
            <Edit size={16} color="#FFFFFF" />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activityCenter}>
          <Text style={styles.sectionTitle}>Activity Center</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{currentUser.profileViews}</Text>
              <Text style={styles.statLabel}>Profile Views</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{currentUser.likesReceived}</Text>
              <Text style={styles.statLabel}>Likes Received</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{currentUser.matches}</Text>
              <Text style={styles.statLabel}>Matches</Text>
            </View>
          </View>

          <View style={styles.quickActionsContainer}>
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.quickActionButton}
                  onPress={action.onPress}
                >
                  <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                    <Icon size={24} color={action.color} />
                  </View>
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Settings & More</Text>
          
          {navigationLinks.map((item, index) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  index === navigationLinks.length - 1 && styles.menuItemLast,
                ]}
                onPress={() => {
                  console.log(`Navigating to ${item.path}`);
                  router.push(item.path as any);
                }}
              >
                <View style={styles.menuItemLeft}>
                  <View
                    style={[
                      styles.menuIconContainer,
                      { backgroundColor: item.color + '20' },
                    ]}
                  >
                    <Icon size={20} color={item.color} />
                  </View>
                  <View style={styles.menuItemTextContainer}>
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                    <Text style={styles.menuItemDescription}>{item.description}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={Colors.light.textMuted} />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.accountSection}>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <LogOut size={20} color={Colors.light.error} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.deleteText}>Delete Account</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  headerTitle: {
    ...typography.h1,
    color: Colors.light.text,
  },
  content: {
    flex: 1,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    backgroundColor: Colors.light.background,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: 16,
    ...Colors.light.shadow.medium,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 2,
  },
  premiumBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    ...Colors.light.shadow.small,
  },
  profileName: {
    ...typography.h3,
    color: Colors.light.text,
    marginBottom: spacing.xs,
  },
  profileDetails: {
    ...typography.body2,
    color: Colors.light.textMuted,
    marginBottom: spacing.xs,
  },
  profileOccupation: {
    ...typography.body2,
    color: Colors.light.textMuted,
    marginBottom: spacing.xs,
  },
  profileId: {
    ...typography.caption,
    color: Colors.light.textMuted,
    marginBottom: spacing.lg,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: Colors.light.primary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: 24,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  activityCenter: {
    backgroundColor: Colors.light.background,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: 16,
    padding: spacing.lg,
    ...Colors.light.shadow.small,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: spacing.md,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h3,
    color: Colors.light.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...typography.caption,
    color: Colors.light.textMuted,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.light.border,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionButton: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  quickActionLabel: {
    ...typography.caption,
    color: Colors.light.text,
    textAlign: 'center',
    fontWeight: '600',
  },
  menuSection: {
    backgroundColor: Colors.light.background,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
    borderRadius: 16,
    padding: spacing.lg,
    ...Colors.light.shadow.small,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemLabel: {
    ...typography.body1,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 2,
  },
  menuItemDescription: {
    ...typography.caption,
    color: Colors.light.textMuted,
  },
  accountSection: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    backgroundColor: Colors.light.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.error,
    marginBottom: spacing.md,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.error,
  },
  deleteButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  deleteText: {
    ...typography.body2,
    color: Colors.light.textMuted,
    textDecorationLine: 'underline',
  },
  version: {
    ...typography.caption,
    color: Colors.light.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
});
