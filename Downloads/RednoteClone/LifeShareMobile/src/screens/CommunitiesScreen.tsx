import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, Search, Users, Trophy, Sparkles } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { LinearGradient } from 'expo-linear-gradient';

const communities = [
  { id: '1', name: 'Fashion Lovers', members: '12.5K', cover: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500', joined: true, description: 'Share your OOTD and fashion tips', avatars: ['https://randomuser.me/api/portraits/women/1.jpg', 'https://randomuser.me/api/portraits/women/2.jpg', 'https://randomuser.me/api/portraits/men/3.jpg'] },
  { id: '2', name: 'Foodies Unite', members: '8.2K', cover: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500', joined: true, description: 'Recipes, restaurant reviews, and food photography', avatars: ['https://randomuser.me/api/portraits/men/4.jpg', 'https://randomuser.me/api/portraits/women/5.jpg'] },
  { id: '3', name: 'Travel Diaries', members: '25K', cover: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=500', joined: false, description: 'Share your travel experiences and tips', avatars: ['https://randomuser.me/api/portraits/women/6.jpg', 'https://randomuser.me/api/portraits/men/7.jpg'] },
  { id: '4', name: 'Fitness Goals', members: '15K', cover: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500', joined: false, description: 'Workout routines, nutrition, and motivation', avatars: ['https://randomuser.me/api/portraits/men/8.jpg', 'https://randomuser.me/api/portraits/men/9.jpg'] },
  { id: '5', name: 'Photography', members: '20K', cover: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500', joined: true, description: 'Tips, techniques, and photo sharing', avatars: ['https://randomuser.me/api/portraits/women/10.jpg', 'https://randomuser.me/api/portraits/women/11.jpg'] },
  { id: '6', name: 'Book Club', members: '5.8K', cover: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=500', joined: false, description: 'Book recommendations and discussions', avatars: ['https://randomuser.me/api/portraits/men/12.jpg'] },
];

export default function CommunitiesScreen() {
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'discover' | 'joined'>('discover');

  const filteredCommunities = communities.filter(c =>
    (activeTab === 'joined' ? c.joined : true) &&
    (c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderCommunity = ({ item }: { item: typeof communities[0] }) => (
    <TouchableOpacity
      style={styles.communityCard}
      activeOpacity={0.9}
      onPress={() => navigation.navigate('CommunityDetail', { community: item } as any)}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.cover }} style={styles.communityCover} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.coverGradient}
        />
        <View style={styles.cardHeaderContent}>
          <View style={styles.badgeContainer}>
            <Users size={12} color="white" />
            <Text style={styles.badgeText}>{item.members}</Text>
          </View>
        </View>
      </View>

      <View style={styles.communityInfo}>
        <View style={styles.infoTopRow}>
          <Text style={styles.communityName}>{item.name}</Text>
          <TouchableOpacity
            style={[styles.joinButton, item.joined && styles.joinedButton]}
          >
            <Text style={[styles.joinButtonText, item.joined && styles.joinedButtonText]}>
              {item.joined ? 'Joined' : 'Join'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.communityDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.avatarPile}>
            {item.avatars.map((avatar, idx) => (
              <Image key={idx} source={{ uri: avatar }} style={[styles.pileAvatar, { marginLeft: idx > 0 ? -12 : 0, zIndex: 10 - idx }]} />
            ))}
          </View>
          {item.joined && (
            <View style={styles.activityIndicator}>
              <View style={styles.dot} />
              <Text style={styles.activityText}>New posts today</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filteredCommunities}
        renderItem={renderCommunity}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <ArrowLeft size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.title}>Communities</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.searchContainer}>
              <Search size={20} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Find your tribe..."
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {/* Trending Section */}
            <View style={styles.trendingSection}>
              <Text style={styles.sectionTitle}>Trending Now 🔥</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.trendingScroll}>
                {communities.slice(0, 3).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.trendingCard}
                    onPress={() => navigation.navigate('CommunityDetail', { community: item } as any)}
                  >
                    <Image source={{ uri: item.cover }} style={styles.trendingCover} />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.8)']}
                      style={styles.coverGradient}
                    />
                    <View style={styles.trendingContent}>
                      <Text style={styles.trendingName}>{item.name}</Text>
                      <Text style={styles.trendingMembers}>{item.members} members</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.tabs}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'discover' && styles.activeTab]}
                onPress={() => setActiveTab('discover')}
              >
                <Sparkles size={16} color={activeTab === 'discover' ? colors.white : colors.textSecondary} style={{ marginRight: 6 }} />
                <Text style={[styles.tabText, activeTab === 'discover' && styles.activeTabText]}>
                  Discover
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'joined' && styles.activeTab]}
                onPress={() => setActiveTab('joined')}
              >
                <Trophy size={16} color={activeTab === 'joined' ? colors.white : colors.textSecondary} style={{ marginRight: 6 }} />
                <Text style={[styles.tabText, activeTab === 'joined' && styles.activeTabText]}>
                  My Groups
                </Text>
              </TouchableOpacity>
            </View>
          </>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <LinearGradient
          colors={[colors.primary, '#FF6B6B']}
          style={styles.fabGradient}
        >
          <Plus size={28} color="white" />
        </LinearGradient>
      </TouchableOpacity>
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
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: 16,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: colors.border,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: colors.text,
    height: '100%',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginRight: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTab: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: colors.white,
  },
  listContent: {
    padding: 16,
    paddingTop: 4,
    paddingBottom: 100,
  },
  communityCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  imageContainer: {
    height: 140,
    width: '100%',
    position: 'relative',
  },
  communityCover: {
    width: '100%',
    height: '100%',
  },
  coverGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  cardHeaderContent: {
    position: 'absolute',
    bottom: 12,
    left: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  communityInfo: {
    padding: 16,
  },
  infoTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  communityName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  joinButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
  },
  joinedButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  joinButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  joinedButtonText: {
    color: colors.textSecondary,
  },
  communityDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarPile: {
    flexDirection: 'row',
  },
  pileAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.card,
  },
  activityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: 6,
  },
  activityText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendingSection: {
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 16,
    marginBottom: 12,
  },
  trendingScroll: {
    paddingLeft: 16,
    marginBottom: 8,
  },
  trendingCard: {
    width: 260,
    height: 160,
    marginRight: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  trendingCover: {
    width: '100%',
    height: '100%',
  },
  trendingContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  trendingName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  trendingMembers: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
});
