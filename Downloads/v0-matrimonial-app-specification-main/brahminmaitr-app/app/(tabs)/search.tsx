import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Search as SearchIcon, SlidersHorizontal, Heart, Sparkles, Users, Clock, Diamond } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '../../constants/colors';
import { typography } from '../../constants/typography';
import { spacing } from '../../constants/spacing';
import { useAppStore } from '../../store/useAppStore';

type FilterType = 'all' | 'ai' | 'mutual' | 'recent' | 'premium';

const filterChips: { id: FilterType; label: string; icon: any; count: number }[] = [
  { id: 'all', label: 'All Matches', icon: Heart, count: 156 },
  { id: 'ai', label: 'AI Matches', icon: Sparkles, count: 42 },
  { id: 'mutual', label: 'Mutual', icon: Users, count: 18 },
  { id: 'recent', label: 'Recent', icon: Clock, count: 24 },
  { id: 'premium', label: 'Premium', icon: Diamond, count: 35 },
];

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { getFilteredMatches, activeFilterType, setActiveFilterType } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const matches = getFilteredMatches();

  const filteredMatches = matches.filter((match) =>
    searchQuery === '' ||
    match.profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    match.profile.occupation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    match.profile.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={[Colors.light.primary, Colors.light.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Search</Text>
            <Text style={styles.headerSubtitle}>Use filters for better matches</Text>
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <SlidersHorizontal size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <SearchIcon size={20} color={Colors.light.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, occupation, or city..."
            placeholderTextColor={Colors.light.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterChipsContainer}
        contentContainerStyle={styles.filterChipsContent}
      >
        {filterChips.map((chip) => {
          const Icon = chip.icon;
          const isActive = activeFilterType === chip.id;
          
          return (
            <TouchableOpacity
              key={chip.id}
              style={[
                styles.filterChip,
                isActive && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilterType(chip.id)}
            >
              <Icon
                size={12}
                color={isActive ? '#FFFFFF' : Colors.light.primary}
              />
              <Text
                style={[
                  styles.filterChipLabel,
                  isActive && styles.filterChipLabelActive,
                ]}
              >
                {chip.label}
              </Text>
              <View
                style={[
                  styles.filterChipBadge,
                  isActive && styles.filterChipBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipBadgeText,
                    isActive && styles.filterChipBadgeTextActive,
                  ]}
                >
                  {chip.count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView style={styles.matchesList} contentContainerStyle={styles.matchesContent}>
        {filteredMatches.length === 0 ? (
          <View style={styles.emptyState}>
            <Heart size={64} color={Colors.light.textMuted} />
            <Text style={styles.emptyTitle}>No matches found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try adjusting your search terms' : 'Try adjusting your filters'}
            </Text>
          </View>
        ) : (
          filteredMatches.map((match) => (
            <TouchableOpacity
              key={match.id}
              style={styles.matchCard}
              onPress={() => router.push(`/profile/${match.profile.id}` as any)}
            >
              <Image
                source={{ uri: match.profile.images[0] }}
                style={styles.matchPhoto}
              />
              {match.profile.isOnline && <View style={styles.onlineIndicator} />}

              <View style={styles.matchInfo}>
                <View style={styles.matchNameRow}>
                  <Text style={styles.matchName}>
                    {match.profile.name}, {match.profile.age}
                  </Text>
                  {match.profile.isVerified && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓</Text>
                    </View>
                  )}
                  {match.profile.isPremium && (
                    <Diamond size={12} color={Colors.light.secondary} fill={Colors.light.secondary} />
                  )}
                </View>

                <Text style={styles.matchOccupation}>{match.profile.occupation}</Text>
                <Text style={styles.matchLocation}>
                  {match.profile.city}, {match.profile.state}
                </Text>
                <Text style={styles.matchDate}>
                  Matched {match.matchedAt.toLocaleDateString()}
                  {match.sharedInterests > 0 && ` • ${match.sharedInterests} shared interests`}
                </Text>
              </View>

              <View style={styles.matchScore}>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreValue}>{match.matchScore}%</Text>
                  <Text style={styles.scoreLabel}>Match</Text>
                </View>
                {match.isMutual && (
                  <View style={styles.mutualBadge}>
                    <Text style={styles.mutualText}>MUTUAL</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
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
    paddingVertical: spacing.xxl,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.xs,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    marginTop: -16,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    height: 50,
    gap: spacing.sm,
    ...Colors.light.shadow.small,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.light.text,
    height: 22,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  filterChipsContainer: {
    maxHeight: 30,
    marginBottom: spacing.lg,
  },
  filterChipsContent: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    paddingHorizontal: spacing.sm,
    borderRadius: 24,
    backgroundColor: Colors.light.background,
    gap: 4,
    ...Colors.light.shadow.small,
  },
  filterChipActive: {
    backgroundColor: Colors.light.primary,
  },
  filterChipLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.light.primary,
  },
  filterChipLabelActive: {
    color: '#FFFFFF',
  },
  filterChipBadge: {
    backgroundColor: Colors.light.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  filterChipBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  filterChipBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.light.textMuted,
  },
  filterChipBadgeTextActive: {
    color: '#FFFFFF',
  },
  matchesList: {
    flex: 1,
  },
  matchesContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  matchCard: {
    flexDirection: 'row',
    backgroundColor: Colors.light.background,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...Colors.light.shadow.small,
  },
  matchPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  onlineIndicator: {
    position: 'absolute',
    left: spacing.md + 44,
    top: spacing.md + 44,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.light.success,
    borderWidth: 2,
    borderColor: Colors.light.background,
  },
  matchInfo: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'center',
  },
  matchNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  matchName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.light.text,
  },
  verifiedBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  matchOccupation: {
    fontSize: 14,
    color: Colors.light.textMuted,
    marginBottom: 2,
  },
  matchLocation: {
    fontSize: 14,
    color: Colors.light.textMuted,
    marginBottom: 2,
  },
  matchDate: {
    fontSize: 11,
    color: Colors.light.textMuted,
  },
  matchScore: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 70,
  },
  scoreBox: {
    backgroundColor: Colors.light.secondary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.light.text,
  },
  scoreLabel: {
    fontSize: 12,
    color: Colors.light.text,
  },
  mutualBadge: {
    backgroundColor: Colors.light.success,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: spacing.xs,
  },
  mutualText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: spacing.lg,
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
