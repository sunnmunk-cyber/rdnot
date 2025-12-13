import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { X, Heart, Star, MapPin, Briefcase, GraduationCap } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import Colors from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing } from '../../constants/spacing';
import { useAppStore } from '../../store/useAppStore';
import { mockProfiles } from '../../mocks/profiles';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.9;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.68;
const SWIPE_THRESHOLD = 100;
const SWIPE_VELOCITY_THRESHOLD = 1000;

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { likeProfile, passProfile, favoriteProfile, passedProfiles } = useAppStore();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showCoachMarks, setShowCoachMarks] = useState(true);
  
  const position = useRef(new Animated.ValueXY()).current;
  const rotation = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-30deg', '0deg', '30deg'],
    extrapolate: 'clamp',
  });

  const availableProfiles = mockProfiles.filter(
    (profile) => !passedProfiles.includes(profile.id)
  );

  const currentProfile = availableProfiles[currentIndex];

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD || gesture.vx > SWIPE_VELOCITY_THRESHOLD / 1000) {
          handleSwipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD || gesture.vx < -SWIPE_VELOCITY_THRESHOLD / 1000) {
          handleSwipeLeft();
        } else if (gesture.dy < -SWIPE_THRESHOLD && Math.abs(gesture.dx) < SWIPE_THRESHOLD) {
          handleSwipeUp();
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 5,
          }).start();
        }
      },
    })
  ).current;

  const handleSwipeLeft = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH * 1.5, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      passProfile(currentProfile.id);
      setCurrentIndex(currentIndex + 1);
      setCurrentImageIndex(0);
      position.setValue({ x: 0, y: 0 });
    });
  };

  const handleSwipeRight = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH * 1.5, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      likeProfile(currentProfile.id);
      setCurrentIndex(currentIndex + 1);
      setCurrentImageIndex(0);
      position.setValue({ x: 0, y: 0 });
    });
  };

  const handleSwipeUp = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    
    Animated.timing(position, {
      toValue: { x: 0, y: -SCREEN_HEIGHT * 1.5 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      favoriteProfile(currentProfile.id);
      likeProfile(currentProfile.id);
      setCurrentIndex(currentIndex + 1);
      setCurrentImageIndex(0);
      position.setValue({ x: 0, y: 0 });
    });
  };

  const handleImageNavigation = (direction: 'left' | 'right') => {
    if (direction === 'left' && currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    } else if (direction === 'right' && currentImageIndex < currentProfile.images.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
    setShowCoachMarks(false);
  };

  const handleCardTap = () => {
    router.push(`/profile/${currentProfile.id}`);
  };

  if (!currentProfile) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.emptyState}>
          <Heart size={64} color={Colors.light.textMuted} />
          <Text style={styles.emptyTitle}>No more profiles</Text>
          <Text style={styles.emptySubtitle}>Check back later for new matches!</Text>
        </View>
      </View>
    );
  }

  const nextProfile = availableProfiles[currentIndex + 1];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
      </View>

      <View style={styles.cardContainer}>
        {nextProfile && (
          <View style={[styles.card, styles.nextCard]}>
            <Image source={{ uri: nextProfile.images[0] }} style={styles.cardImage} />
          </View>
        )}

        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.card,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotate: rotation },
              ],
            },
          ]}
        >
          <View style={styles.imageContainer}>
            <TouchableOpacity
              style={styles.imageLeftTap}
              onPress={() => handleImageNavigation('left')}
              activeOpacity={1}
            />
            <TouchableOpacity
              style={styles.imageRightTap}
              onPress={() => handleImageNavigation('right')}
              activeOpacity={1}
            />
            
            <Image
              source={{ uri: currentProfile.images[currentImageIndex] }}
              style={styles.cardImage}
            />

            <View style={styles.imageIndicator}>
              <Text style={styles.imageIndicatorText}>
                {currentImageIndex + 1}/{currentProfile.images.length}
              </Text>
            </View>

            <View style={styles.matchBadge}>
              <Text style={styles.matchBadgeText}>92% Match</Text>
            </View>

            <View style={styles.dotIndicators}>
              {currentProfile.images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentImageIndex && styles.dotActive,
                  ]}
                />
              ))}
            </View>

            {showCoachMarks && (
              <View style={styles.coachMarks}>
                <Text style={styles.coachMarksText}>
                  Tap left/right to change photo • Tap bottom to view profile
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.infoOverlay}
              onPress={handleCardTap}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.gradient}
              >
                <View style={styles.profileInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>
                      {currentProfile.name}, {currentProfile.age}
                    </Text>
                    {currentProfile.isVerified && (
                      <View style={styles.verifiedBadge}>
                        <Text style={styles.verifiedText}>✓</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.infoRow}>
                    <MapPin size={14} color="#FFFFFF" />
                    <Text style={styles.infoText}>
                      {currentProfile.city}, {currentProfile.state}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Briefcase size={14} color="#FFFFFF" />
                    <Text style={styles.infoText}>{currentProfile.occupation}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <GraduationCap size={14} color="#FFFFFF" />
                    <Text style={styles.infoText}>{currentProfile.education}</Text>
                  </View>

                  <View style={styles.interestTags}>
                    {currentProfile.interests.slice(0, 2).map((interest, index) => (
                      <View key={index} style={styles.interestTag}>
                        <Text style={styles.interestTagText}>{interest}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={handleSwipeLeft}
        >
          <X size={28} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superLikeButton]}
          onPress={handleSwipeUp}
        >
          <Star size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={handleSwipeRight}
        >
          <Heart size={28} color="#FFFFFF" fill="#FFFFFF" />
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
  header: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  headerTitle: {
    ...typography.h1,
    color: Colors.light.text,
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    position: 'absolute',
    ...Colors.light.shadow.large,
  },
  nextCard: {
    transform: [{ scale: 0.95 }],
    opacity: 0.5,
  },
  imageContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardImage: {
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
  imageIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 20,
  },
  imageIndicatorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  matchBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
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
  dotIndicators: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    zIndex: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
  },
  coachMarks: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
    borderRadius: 12,
    zIndex: 20,
  },
  coachMarksText: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    zIndex: 15,
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.xl,
  },
  profileInfo: {
    gap: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  interestTags: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  interestTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestTagText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...Colors.light.shadow.medium,
  },
  passButton: {
    backgroundColor: Colors.light.error,
  },
  superLikeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.light.secondary,
  },
  likeButton: {
    backgroundColor: Colors.light.success,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: Colors.light.text,
  },
  emptySubtitle: {
    ...typography.body1,
    color: Colors.light.textMuted,
    textAlign: 'center',
  },
});
