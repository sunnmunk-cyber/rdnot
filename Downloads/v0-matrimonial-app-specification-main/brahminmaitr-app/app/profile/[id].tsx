import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Flag,
  X,
  MessageCircle,
  Heart,
  MapPin,
  Briefcase,
  GraduationCap,
  Ruler,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing } from '../../constants/spacing';
import { mockProfiles } from '../../mocks/profiles';
import { useAppStore } from '../../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { likeProfile, passProfile } = useAppStore();

  const profile = mockProfiles.find((p) => p.id === id);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text>Profile not found</Text>
      </View>
    );
  }

  const handleImageTap = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    } else if (direction === 'right' && currentImageIndex < profile.images.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const handlePass = () => {
    passProfile(profile.id);
    router.back();
  };

  const handleLike = () => {
    likeProfile(profile.id);
  };

  const handleMessage = () => {
    router.push(`/chat/${profile.userId}` as any);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.imageSection}>
          <TouchableOpacity
            style={styles.imageLeftTap}
            onPress={() => handleImageTap('left')}
            activeOpacity={1}
          />
          <TouchableOpacity
            style={styles.imageRightTap}
            onPress={() => handleImageTap('right')}
            activeOpacity={1}
          />

          <Image
            source={{ uri: profile.images[currentImageIndex] }}
            style={styles.heroImage}
          />

          <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.headerButton}>
                <Share2 size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton}>
                <Flag size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.matchBadge}>
            <Text style={styles.matchBadgeText}>92% Match</Text>
          </View>

          {profile.isPremium && (
            <View style={styles.premiumBadge}>
              <Star size={12} color={Colors.light.secondary} fill={Colors.light.secondary} />
              <Text style={styles.premiumBadgeText}>Premium</Text>
            </View>
          )}

          <View style={styles.imageIndicators}>
            {profile.images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  index === currentImageIndex && styles.indicatorActive,
                ]}
              />
            ))}
          </View>

          <View style={styles.thumbnailContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {profile.images.map((image, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setCurrentImageIndex(index)}
                  style={[
                    styles.thumbnail,
                    index === currentImageIndex && styles.thumbnailActive,
                  ]}
                >
                  <Image source={{ uri: image }} style={styles.thumbnailImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {profile.name}, {profile.age}
              </Text>
              {profile.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
            </View>
            <Text style={styles.lastSeen}>
              {profile.isOnline ? 'Online now' : `Last seen ${profile.lastSeen.toLocaleDateString()}`}
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Briefcase size={18} color={Colors.light.primary} />
                <Text style={styles.infoLabel}>Occupation</Text>
                <Text style={styles.infoValue}>{profile.occupation}</Text>
              </View>
              <View style={styles.infoItem}>
                <GraduationCap size={18} color={Colors.light.primary} />
                <Text style={styles.infoLabel}>Education</Text>
                <Text style={styles.infoValue}>{profile.education}</Text>
              </View>
              <View style={styles.infoItem}>
                <MapPin size={18} color={Colors.light.primary} />
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>
                  {profile.city}, {profile.state}
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Ruler size={18} color={Colors.light.primary} />
                <Text style={styles.infoLabel}>Height</Text>
                <Text style={styles.infoValue}>{profile.height}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            <Text style={styles.bio}>{profile.bio}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Details</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Caste</Text>
                <Text style={styles.detailValue}>{profile.caste}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Gotra</Text>
                <Text style={styles.detailValue}>{profile.gotra}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Mother Tongue</Text>
                <Text style={styles.detailValue}>{profile.motherTongue}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Diet</Text>
                <Text style={styles.detailValue}>{profile.diet}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Drinking</Text>
                <Text style={styles.detailValue}>{profile.drinking}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Smoking</Text>
                <Text style={styles.detailValue}>{profile.smoking}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Family Details</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Family Type</Text>
                <Text style={styles.detailValue}>{profile.familyType}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Family Status</Text>
                <Text style={styles.detailValue}>{profile.familyStatus}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Father&apos;s Occupation</Text>
                <Text style={styles.detailValue}>{profile.fatherOccupation}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Mother&apos;s Occupation</Text>
                <Text style={styles.detailValue}>{profile.motherOccupation}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Siblings</Text>
                <Text style={styles.detailValue}>{profile.siblings}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests & Hobbies</Text>
            <View style={styles.interestTags}>
              {profile.interests.map((interest, index) => (
                <View key={index} style={styles.interestTag}>
                  <Text style={styles.interestTagText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Horoscope Details</Text>
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Rashi</Text>
                <Text style={styles.detailValue}>{profile.rashi}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Nakshatra</Text>
                <Text style={styles.detailValue}>{profile.nakshatra}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Manglik</Text>
                <Text style={styles.detailValue}>{profile.manglik}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Birth Time</Text>
                <Text style={styles.detailValue}>{profile.birthTime}</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Partner Preferences</Text>
            <Text style={styles.bio}>{profile.partnerPreferences}</Text>
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.passActionButton} onPress={handlePass}>
          <X size={24} color={Colors.light.error} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.messageButton} onPress={handleMessage}>
          <MessageCircle size={20} color="#FFFFFF" />
          <Text style={styles.messageButtonText}>Message</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.likeActionButton} onPress={handleLike}>
          <Heart size={24} color={Colors.light.success} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  imageSection: {
    height: SCREEN_WIDTH * 1.2,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageLeftTap: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '50%',
    zIndex: 10,
  },
  imageRightTap: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '50%',
    zIndex: 10,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    zIndex: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  matchBadge: {
    position: 'absolute',
    top: 80,
    right: spacing.lg,
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 20,
  },
  matchBadgeText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '700',
  },
  premiumBadge: {
    position: 'absolute',
    top: 80,
    left: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    zIndex: 20,
  },
  premiumBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 80,
    left: spacing.lg,
    flexDirection: 'row',
    gap: 6,
    zIndex: 20,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  indicatorActive: {
    backgroundColor: '#FFFFFF',
  },
  thumbnailContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    zIndex: 20,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 8,
    marginRight: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbnailActive: {
    borderColor: Colors.light.primary,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  content: {
    padding: spacing.xl,
  },
  section: {
    marginBottom: spacing.xxl,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  name: {
    ...typography.h2,
    color: Colors.light.text,
  },
  verifiedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  lastSeen: {
    ...typography.body2,
    color: Colors.light.textMuted,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  infoItem: {
    width: (SCREEN_WIDTH - spacing.xl * 2 - spacing.lg) / 2,
    backgroundColor: Colors.light.background,
    padding: spacing.lg,
    borderRadius: 12,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  infoLabel: {
    ...typography.caption,
    color: Colors.light.textMuted,
    marginTop: spacing.xs,
  },
  infoValue: {
    ...typography.body1,
    fontWeight: '600',
    color: Colors.light.text,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: spacing.md,
  },
  bio: {
    ...typography.body1,
    color: Colors.light.textMuted,
    lineHeight: 24,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  detailItem: {
    width: (SCREEN_WIDTH - spacing.xl * 2 - spacing.md) / 2,
  },
  detailLabel: {
    ...typography.caption,
    color: Colors.light.textMuted,
    marginBottom: spacing.xs,
  },
  detailValue: {
    ...typography.body1,
    fontWeight: '600',
    color: Colors.light.text,
  },
  interestTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  interestTag: {
    backgroundColor: Colors.light.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
  },
  interestTagText: {
    ...typography.body2,
    color: Colors.light.primary,
    fontWeight: '600',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    backgroundColor: Colors.light.background,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    ...Colors.light.shadow.medium,
  },
  passActionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.light.error,
  },
  likeActionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.light.success,
  },
  messageButton: {
    flex: 1,
    marginHorizontal: spacing.md,
    height: 56,
    backgroundColor: Colors.light.primary,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...Colors.light.shadow.medium,
  },
  messageButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
