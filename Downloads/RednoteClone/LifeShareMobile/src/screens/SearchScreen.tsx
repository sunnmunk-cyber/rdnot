import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useQuery } from '@tanstack/react-query';
import { searchApi, reelsApi, usersApi } from '../services/api';
import * as Haptics from 'expo-haptics';
import { SUGGESTED_USERS, SuggestedUser } from '../services/mockData';
import { CheckCircle, Users } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = width / 3;

type RootStackParamList = {
  Search: { type?: 'reels' | 'default'; query?: string };
};

type SearchScreenRouteProp = RouteProp<RootStackParamList, 'Search'>;

// Filter Options
const SORT_OPTIONS = [
  { id: 'top', label: 'Top' },
  { id: 'latest', label: 'Latest' },
  { id: 'most_liked', label: 'Most Liked' },
  { id: 'most_commented', label: 'Most Commented' },
  { id: 'most_saved', label: 'Most Saved' },
];

const TYPE_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'video', label: 'Video' },
  { id: 'live', label: 'Live' },
  { id: 'post', label: 'Post' },
];

const TIME_OPTIONS = [
  { id: 'all', label: 'All Time' },
  { id: '24h', label: 'Past 24 Hours' },
  { id: 'week', label: 'Past Week' },
  { id: 'month', label: 'Past Month' },
  { id: '6months', label: 'Past 6 Months' },
];

const VIEW_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'viewed', label: 'Viewed' },
  { id: 'not_viewed', label: 'Not Viewed' },
  { id: 'following', label: 'Following' },
];

const CATEGORY_TABS = ['All', 'Users', 'Posts', 'Products', 'Videos', 'Live'];

// MOCK_REELS removed in favor of real API


const recentSearches = ['Fashion trends', 'Healthy recipes', 'Travel tips', 'Skincare routine'];

const formatFollowers = (count: number): string => {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return count.toString();
};

const getSuggestionReasonText = (reason: string, mutualFriends?: number): string => {
  switch (reason) {
    case 'mutual_friends':
      return mutualFriends ? `${mutualFriends} mutual friends` : 'Friends follow';
    case 'similar_interests':
      return 'Similar interests';
    case 'popular':
      return 'Popular creator';
    case 'new_creator':
      return 'Rising creator';
    case 'followed_by':
      return 'Followed by friends';
    default:
      return 'Suggested';
  }
};

const trendingSearches = [
  { id: '1', term: '#trending', count: '2.5M posts' },
  { id: '2', term: '#fashion2024', count: '1.2M posts' },
  { id: '3', term: '#foodie', count: '890K posts' },
  { id: '4', term: '#travel', count: '3.1M posts' },
];

// Styles defined first
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.card, gap: 12 },
  backButton: { padding: 4 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 12, height: 40 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 16, color: colors.text },
  categoryTabsContainer: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  categoryTabs: { paddingHorizontal: 12, paddingVertical: 8 },
  categoryTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 8 },
  categoryTabActive: { backgroundColor: colors.primary },
  categoryTabText: { fontSize: 14, fontWeight: '500', color: colors.text },
  categoryTabTextActive: { color: colors.white },
  filterBar: { backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 8 },
  filterChips: { paddingHorizontal: 12, flexDirection: 'row' },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: 8 },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { fontSize: 13, color: colors.text },
  filterChipTextActive: { color: colors.white },
  clearFiltersBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6 },
  clearFiltersText: { fontSize: 13, color: colors.primary, marginLeft: 4 },
  content: { flex: 1 },
  section: { padding: 16, backgroundColor: colors.card, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  clearText: { fontSize: 14, color: colors.primary },
  recentItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  recentText: { flex: 1, marginLeft: 12, color: colors.text, fontSize: 15 },
  trendingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  trendingIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' },
  trendingInfo: { flex: 1, marginLeft: 12 },
  trendingTerm: { fontSize: 15, fontWeight: '500', color: colors.text },
  trendingCount: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  suggestedAvatarWrapper: { position: 'relative' },
  userAvatar: { width: 48, height: 48, borderRadius: 24 },
  verifiedBadgeSmall: { position: 'absolute', bottom: 0, right: -2, backgroundColor: colors.card, borderRadius: 8 },
  userInfo: { flex: 1, marginLeft: 12 },
  username: { fontWeight: '600', color: colors.text },
  displayName: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  suggestionReasonRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  suggestionReasonSmall: { fontSize: 11, color: colors.textMuted },
  followBtn: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  followBtnText: { color: colors.white, fontWeight: '600', fontSize: 13 },
  gridContainer: { flex: 1, backgroundColor: 'black' },
  reelGridItem: { width: COLUMN_WIDTH, height: COLUMN_WIDTH * 1.5, padding: 1 },
  reelGridImage: { flex: 1, backgroundColor: '#222' },
  reelPlaceholder: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#222', justifyContent: 'center', alignItems: 'center', margin: 1 },
  reelPlayOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  reelPlayButton: { backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 25, width: 50, height: 50, justifyContent: 'center', alignItems: 'center' },
  reelViewsOverlay: { position: 'absolute', bottom: 6, left: 6, flexDirection: 'row', alignItems: 'center' },
  reelViewsText: { color: colors.white, fontSize: 11, fontWeight: '600', marginLeft: 4 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 12, color: colors.textMuted, fontSize: 14 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: colors.textMuted, marginTop: 8, textAlign: 'center' },
  resultItem: { flexDirection: 'row', padding: 12, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  resultImage: { width: 80, height: 80, borderRadius: 8, backgroundColor: colors.surface },
  resultInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  resultTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  resultDescription: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  resultMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 12 },
  resultMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resultMetaText: { fontSize: 12, color: colors.textMuted },
  resultPrice: { fontSize: 14, fontWeight: '700', color: colors.primary },
  resultUserItem: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  resultUserAvatar: { width: 56, height: 56, borderRadius: 28 },
  resultUserInfo: { flex: 1, marginLeft: 12 },
  resultUsername: { fontSize: 16, fontWeight: '600', color: colors.text },
  resultDisplayName: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  resultFollowers: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  resultFollowBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8 },
  resultFollowBtnText: { color: colors.white, fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40 },
  modalHeader: { alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  modalOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalOptionActive: { backgroundColor: colors.surface },
  modalOptionText: { fontSize: 16, color: colors.text },
  modalOptionTextActive: { color: colors.primary, fontWeight: '600' },
});

// Components
const ReelGridItem = ({ item, onPress }: { item: { id: string, image: string, views: string }; onPress: () => void }) => (
  <TouchableOpacity style={styles.reelGridItem} onPress={onPress}>
    <Image source={{ uri: item.image }} style={styles.reelGridImage} />
    <View style={styles.reelPlayOverlay}>
      <View style={styles.reelPlayButton}>
        <Ionicons name="play" size={24} color="rgba(255,255,255,0.9)" />
      </View>
    </View>
    <View style={styles.reelViewsOverlay}>
      <Ionicons name="play" size={12} color={colors.white} />
      <Text style={styles.reelViewsText}>{item.views}</Text>
    </View>
  </TouchableOpacity>
);

const FilterChip = ({ label, isActive, onPress, hasDropdown }: { label: string; isActive: boolean; onPress: () => void; hasDropdown?: boolean }) => (
  <TouchableOpacity style={[styles.filterChip, isActive && styles.filterChipActive]} onPress={onPress}>
    <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>{label}</Text>
    {hasDropdown && <Ionicons name="chevron-down" size={14} color={isActive ? colors.white : colors.text} style={{ marginLeft: 4 }} />}
  </TouchableOpacity>
);

const FilterModal = ({ visible, onClose, title, options, selectedId, onSelect }: { visible: boolean; onClose: () => void; title: string; options: { id: string; label: string }[]; selectedId: string; onSelect: (id: string) => void }) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{title}</Text>
        </View>
        {options.map((option) => (
          <TouchableOpacity key={option.id} style={[styles.modalOption, selectedId === option.id && styles.modalOptionActive]} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect(option.id); onClose(); }}>
            <Text style={[styles.modalOptionText, selectedId === option.id && styles.modalOptionTextActive]}>{option.label}</Text>
            {selectedId === option.id && <Ionicons name="checkmark" size={20} color={colors.primary} />}
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  </Modal>
);

const SearchResults = ({ query, activeCategory }: { query: string; activeCategory: string }) => {
  const navigation = useNavigation<any>();
  const { data: results, isLoading } = useQuery({
    queryKey: ['search', query, activeCategory],
    queryFn: async () => {
      const cat = activeCategory.toLowerCase();
      if (cat === 'users') return (await searchApi.users(query)).data.map((u: any) => ({ ...u, type: 'user' }));
      if (cat === 'products') return (await searchApi.products(query)).data.map((p: any) => ({ ...p, type: 'product' }));
      return (await searchApi.posts(query)).data.map((p: any) => ({ ...p, type: 'post' }));
    },
    enabled: query.length > 1
  });

  if (isLoading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.loadingText}>Searching...</Text></View>;
  if (!results?.length) return <View style={styles.emptyContainer}><Ionicons name="search-outline" size={48} color={colors.textMuted} /><Text style={styles.emptyTitle}>No results</Text></View>;

  if (activeCategory === 'Users') {
    return (
      <FlatList data={results} keyExtractor={(item) => item.id} renderItem={({ item }) => (
        <TouchableOpacity style={styles.resultUserItem} onPress={() => navigation.navigate('UserProfile', { userId: item.id })}>
          <Image source={{ uri: item.avatar || 'https://via.placeholder.com/50' }} style={styles.resultUserAvatar} />
          <View style={styles.resultUserInfo}>
            <Text style={styles.resultUsername}>{item.username}</Text>
            <Text style={styles.resultDisplayName}>{item.displayName}</Text>
          </View>
          <TouchableOpacity style={styles.resultFollowBtn}><Text style={styles.resultFollowBtnText}>Follow</Text></TouchableOpacity>
        </TouchableOpacity>
      )} />
    );
  }

  return (
    <FlatList data={results} keyExtractor={(item) => item.id} renderItem={({ item }) => (
      <TouchableOpacity style={styles.resultItem} onPress={() => navigation.navigate(item.type === 'product' ? 'ProductDetail' : 'PostDetail', { [item.type]: item })}>
        <Image source={{ uri: item.imageUrl || 'https://via.placeholder.com/80' }} style={styles.resultImage} />
        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle} numberOfLines={2}>{item.title || item.name}</Text>
          {item.description && <Text style={styles.resultDescription} numberOfLines={2}>{item.description}</Text>}
          <View style={styles.resultMeta}>
            {item.likesCount !== undefined && <View style={styles.resultMetaItem}><Ionicons name="heart" size={12} color={colors.textMuted} /><Text style={styles.resultMetaText}>{item.likesCount}</Text></View>}
            {item.price !== undefined && <Text style={styles.resultPrice}>${item.price}</Text>}
          </View>
        </View>
      </TouchableOpacity>
    )} />
  );
};


export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<SearchScreenRouteProp>();
  const searchType = route.params?.type || 'default';

  const [query, setQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('top');
  const [contentType, setContentType] = useState('all');
  const [timeRange, setTimeRange] = useState('all');
  const [viewFilter, setViewFilter] = useState('all');
  const [showSortModal, setShowSortModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [searchHistory, setSearchHistory] = useState(recentSearches);

  // Fetch trending reels for explore grid
  const { data: trendingReels = [], isLoading: isTrendingLoading } = useQuery({
    queryKey: ['explore-reels'],
    queryFn: async () => {
      try {
        const response = await reelsApi.getFeed('trending');
        return response.data || [];
      } catch (error) {
        return [];
      }
    },
    enabled: true // Always load initially
  });

  const clearSearch = useCallback(() => { setQuery(''); setIsSearchFocused(false); }, []);
  const clearHistory = useCallback(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSearchHistory([]); }, []);
  const removeHistoryItem = useCallback((item: string) => setSearchHistory(prev => prev.filter(s => s !== item)), []);
  const handleSearch = useCallback((term: string) => {
    setQuery(term);
    setIsSearchFocused(false);
    if (!searchHistory.includes(term)) setSearchHistory(prev => [term, ...prev.slice(0, 9)]);
  }, [searchHistory]);

  const getSortLabel = () => SORT_OPTIONS.find(o => o.id === sortBy)?.label || 'Top';
  const getTypeLabel = () => TYPE_OPTIONS.find(o => o.id === contentType)?.label || 'All';
  const getTimeLabel = () => TIME_OPTIONS.find(o => o.id === timeRange)?.label || 'All Time';
  const getViewLabel = () => VIEW_OPTIONS.find(o => o.id === viewFilter)?.label || 'All';
  const hasActiveFilters = sortBy !== 'top' || contentType !== 'all' || timeRange !== 'all' || viewFilter !== 'all';
  const resetFilters = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSortBy('top'); setContentType('all'); setTimeRange('all'); setViewFilter('all'); };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput style={styles.searchInput} placeholder="Search users, posts, products..." placeholderTextColor={colors.textMuted} value={query} onChangeText={setQuery} onFocus={() => setIsSearchFocused(true)} onSubmitEditing={() => handleSearch(query)} returnKeyType="search" autoFocus={searchType !== 'reels'} />
          {query.length > 0 && <TouchableOpacity onPress={clearSearch}><Ionicons name="close-circle" size={20} color={colors.textMuted} /></TouchableOpacity>}
        </View>
      </View>

      {searchType === 'reels' && !isSearchFocused && query.length === 0 ? (
        <View style={styles.gridContainer}>
          {isTrendingLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList 
              data={trendingReels} 
              keyExtractor={item => item.id} 
              numColumns={3} 
              renderItem={({ item, index }) => (
                <ReelGridItem 
                  item={{
                    id: item.id,
                    image: item.imageUrl || item.videoUrl || 'https://via.placeholder.com/400',
                    views: item.viewsCount ? `${item.viewsCount}` : '0'
                  }} 
                  onPress={() => navigation.navigate('Reels', { initialIndex: index, feedType: 'trending' })} 
                />
              )} 
            />
          )}
        </View>
      ) : query.length > 0 && !isSearchFocused ? (
        <>
          <View style={styles.categoryTabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryTabs}>
              {CATEGORY_TABS.map((tab) => (
                <TouchableOpacity key={tab} style={[styles.categoryTab, activeCategory === tab && styles.categoryTabActive]} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveCategory(tab); }}>
                  <Text style={[styles.categoryTabText, activeCategory === tab && styles.categoryTabTextActive]}>{tab}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <View style={styles.filterBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChips}>
              <FilterChip label={getSortLabel()} isActive={sortBy !== 'top'} onPress={() => setShowSortModal(true)} hasDropdown />
              <FilterChip label={getTypeLabel()} isActive={contentType !== 'all'} onPress={() => setShowTypeModal(true)} hasDropdown />
              <FilterChip label={getTimeLabel()} isActive={timeRange !== 'all'} onPress={() => setShowTimeModal(true)} hasDropdown />
              <FilterChip label={getViewLabel()} isActive={viewFilter !== 'all'} onPress={() => setShowViewModal(true)} hasDropdown />
              {hasActiveFilters && <TouchableOpacity style={styles.clearFiltersBtn} onPress={resetFilters}><Ionicons name="close" size={16} color={colors.primary} /><Text style={styles.clearFiltersText}>Clear</Text></TouchableOpacity>}
            </ScrollView>
          </View>
          <SearchResults query={query} activeCategory={activeCategory} />
        </>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {searchHistory.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Searches</Text>
                <TouchableOpacity onPress={clearHistory}><Text style={styles.clearText}>Clear All</Text></TouchableOpacity>
              </View>
              {searchHistory.map((search, index) => (
                <TouchableOpacity key={index} style={styles.recentItem} onPress={() => handleSearch(search)}>
                  <Ionicons name="time-outline" size={20} color={colors.textMuted} />
                  <Text style={styles.recentText}>{search}</Text>
                  <TouchableOpacity onPress={() => removeHistoryItem(search)}><Ionicons name="close" size={18} color={colors.textMuted} /></TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trending Searches</Text>
            {trendingSearches.map((item) => (
              <TouchableOpacity key={item.id} style={styles.trendingItem} onPress={() => handleSearch(item.term)}>
                <View style={styles.trendingIcon}><Ionicons name="trending-up" size={18} color={colors.primary} /></View>
                <View style={styles.trendingInfo}><Text style={styles.trendingTerm}>{item.term}</Text><Text style={styles.trendingCount}>{item.count}</Text></View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Discover Creators</Text>
                <TouchableOpacity><Text style={styles.clearText}>See All</Text></TouchableOpacity>
              </View>
              {SUGGESTED_USERS.slice(0, 5).map((user: SuggestedUser) => (
                <TouchableOpacity key={user.id} style={styles.userItem} onPress={() => navigation.navigate('UserProfile', { userId: user.id })}>
                  <View style={styles.suggestedAvatarWrapper}>
                    <Image source={{ uri: user.avatar }} style={styles.userAvatar} />
                    {user.isVerified && (
                      <View style={styles.verifiedBadgeSmall}>
                        <CheckCircle size={12} color="#fff" fill={colors.primary} />
                      </View>
                    )}
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.username}>{user.username}</Text>
                    <Text style={styles.displayName}>{user.displayName} • {formatFollowers(user.followersCount)} followers</Text>
                    <View style={styles.suggestionReasonRow}>
                      {user.suggestionReason === 'mutual_friends' && <Users size={10} color={colors.textMuted} />}
                      <Text style={styles.suggestionReasonSmall}>{getSuggestionReasonText(user.suggestionReason, user.mutualFriends)}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.followBtn}><Text style={styles.followBtnText}>Follow</Text></TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
        </ScrollView>
      )}

      <FilterModal visible={showSortModal} onClose={() => setShowSortModal(false)} title="Sort By" options={SORT_OPTIONS} selectedId={sortBy} onSelect={setSortBy} />
      <FilterModal visible={showTypeModal} onClose={() => setShowTypeModal(false)} title="Content Type" options={TYPE_OPTIONS} selectedId={contentType} onSelect={setContentType} />
      <FilterModal visible={showTimeModal} onClose={() => setShowTimeModal(false)} title="Time Range" options={TIME_OPTIONS} selectedId={timeRange} onSelect={setTimeRange} />
      <FilterModal visible={showViewModal} onClose={() => setShowViewModal(false)} title="View Status" options={VIEW_OPTIONS} selectedId={viewFilter} onSelect={setViewFilter} />
    </SafeAreaView>
  );
}
