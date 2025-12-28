import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export type BadgeType = 'verified' | 'creator' | 'top_seller' | 'influencer' | 'early_adopter' | 'premium';

interface Badge {
  type: BadgeType;
  icon: string;
  color: string;
  label: string;
}

const badgeConfig: Record<BadgeType, Badge> = {
  verified: {
    type: 'verified',
    icon: 'checkmark-circle',
    color: '#1DA1F2',
    label: 'Verified',
  },
  creator: {
    type: 'creator',
    icon: 'videocam',
    color: '#FF4757',
    label: 'Creator',
  },
  top_seller: {
    type: 'top_seller',
    icon: 'star',
    color: '#FFD700',
    label: 'Top Seller',
  },
  influencer: {
    type: 'influencer',
    icon: 'flame',
    color: '#FF6B6B',
    label: 'Influencer',
  },
  early_adopter: {
    type: 'early_adopter',
    icon: 'rocket',
    color: '#9B59B6',
    label: 'Early Adopter',
  },
  premium: {
    type: 'premium',
    icon: 'diamond',
    color: '#00CEC9',
    label: 'Premium',
  },
};

interface UserBadgesProps {
  badges: BadgeType[];
  size?: 'small' | 'medium' | 'large';
  showLabels?: boolean;
}

export default function UserBadges({ badges, size = 'small', showLabels = false }: UserBadgesProps) {
  const iconSize = size === 'small' ? 14 : size === 'medium' ? 18 : 24;

  if (badges.length === 0) return null;

  return (
    <View style={styles.container}>
      {badges.map((badgeType) => {
        const badge = badgeConfig[badgeType];
        if (!badge) return null;

        return (
          <View key={badge.type} style={[styles.badge, showLabels && styles.badgeWithLabel]}>
            <Ionicons name={badge.icon as any} size={iconSize} color={badge.color} />
            {showLabels && <Text style={[styles.label, { color: badge.color }]}>{badge.label}</Text>}
          </View>
        );
      })}
    </View>
  );
}

interface SingleBadgeProps {
  type: BadgeType;
  size?: number;
}

export function SingleBadge({ type, size = 16 }: SingleBadgeProps) {
  const badge = badgeConfig[type];
  if (!badge) return null;

  return <Ionicons name={badge.icon as any} size={size} color={badge.color} />;
}

interface BadgeListProps {
  badges: BadgeType[];
}

export function BadgeList({ badges }: BadgeListProps) {
  return (
    <View style={styles.listContainer}>
      {badges.map((badgeType) => {
        const badge = badgeConfig[badgeType];
        if (!badge) return null;

        return (
          <View key={badge.type} style={styles.listItem}>
            <View style={[styles.listIcon, { backgroundColor: badge.color + '20' }]}>
              <Ionicons name={badge.icon as any} size={24} color={badge.color} />
            </View>
            <View style={styles.listContent}>
              <Text style={styles.listLabel}>{badge.label}</Text>
              <Text style={styles.listDescription}>
                {getBadgeDescription(badge.type)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function getBadgeDescription(type: BadgeType): string {
  switch (type) {
    case 'verified':
      return 'This account has been verified as authentic';
    case 'creator':
      return 'Active content creator on LifeShare';
    case 'top_seller':
      return 'Top-rated seller with excellent reviews';
    case 'influencer':
      return 'Popular account with high engagement';
    case 'early_adopter':
      return 'Joined LifeShare in its early days';
    case 'premium':
      return 'Premium subscription member';
    default:
      return '';
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badge: {
    marginLeft: 4,
  },
  badgeWithLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  listContainer: {
    gap: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    flex: 1,
    marginLeft: 12,
  },
  listLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  listDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
