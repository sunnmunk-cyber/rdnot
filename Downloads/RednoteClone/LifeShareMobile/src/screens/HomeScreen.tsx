import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { MasonryFlashList, FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Menu, Search, MapPin, Users, ArrowRight, Play, ShoppingBag } from 'lucide-react-native';

import { colors } from '../theme/colors';
import { Post, Story } from '../types';
import { postsApi, storiesApi } from '../services/api';

// Import Screens
import ExploreScreen from './ExploreScreen';
import SidebarMenu from '../components/SidebarMenu';

const { width } = Dimensions.get('window');

const TABS = ['Feed', 'Explore', 'Reels'];
const SUB_TABS = ['For You', 'Following', 'Local', 'Community'];

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState('Feed');
  const [activeSubTab, setActiveSubTab] = useState('For You');
  const [refreshing, setRefreshing] = useState(false);
  const [isSidebarVisible, setSidebarVisible] = useState(false);
  
  // Debug Socket Connection
  React.useEffect(() => {
    // Import dynamically or check global state if possible, but simplest is to just check setInterval
    const interval = setInterval(() => {
       // We can't easily import wsService here without adding it to imports
       // Let's just assume we want to verify visually via UI later if it fails
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Infinite Query for Posts
  const {
    data: postsData,
    isLoading: isPostsLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch: refetchPosts
  } = useInfiniteQuery({
    queryKey: ['posts', activeSubTab],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await postsApi.getAll(pageParam, 20); // 20 seems good for masonry
      return response.data;
    },
    getNextPageParam: (lastPage, allPages) => {
      // If last page is less than limit, we're likely done
      if (lastPage.length < 20) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
  });

  const { data: stories, isLoading: isStoriesLoading, refetch: refetchStories } = useQuery({
    queryKey: ['stories'],
    queryFn: async () => {
      const response = await storiesApi.getAll();
      return response.data;
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchPosts(), refetchStories()]);
    setRefreshing(false);
  };

  const loadMorePosts = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  // Flatten infinite query pages
  const activePosts = useMemo(() => {
    return postsData?.pages.flat() || [];
  }, [postsData]);

  const activeStories = useMemo(() => stories || [], [stories]);
  // Type assertion to handle the mixed array
  const displayStories = useMemo(() => ['add', ...activeStories] as (Story | 'add')[], [activeStories]);

  // Enhanced Image Component with Caching
  const CachedImage = useCallback(({ uri, style, contentFit = 'cover', cachePolicy='memory-disk' }: any) => (
    <Image
      source={{ uri }}
      style={style}
      contentFit={contentFit}
      transition={200}
      cachePolicy={cachePolicy}
    />
  ), []);

  const renderStory = useCallback(({ item, index }: { item: Story | 'add', index: number }) => {
    if (item === 'add') {
      return (
        <TouchableOpacity 
          style={styles.storyContainer} 
          onPress={() => navigation.navigate('Create')}
        >
          <View style={styles.addStoryRing}>
            <Text style={styles.addStoryPlus}>+</Text>
          </View>
          <Text style={styles.storyUsername}>Your Story</Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.storyContainer}
        onPress={() => navigation.navigate('Stories', { 
            storyIndex: index - 1,
            stories: activeStories 
        })}
      >
        <LinearGradient
          colors={item.viewed ? [colors.border, colors.border] : ['#FF4757', '#FF6B7A', '#FFA502']}
          style={styles.storyRing}
        >
          <View style={styles.storyImageContainer}>
            <CachedImage uri={item.imageUrl} style={styles.storyImage} />
          </View>
        </LinearGradient>
        <Text style={styles.storyUsername} numberOfLines={1}>
          {item.user?.username || 'User'}
        </Text>
      </TouchableOpacity>
    );
  }, [navigation, CachedImage, activeStories]);

  const renderPost = useCallback(({ item, index }: { item: Post; index: number }) => {
    // Determine height based on index or content type for Masonry effect
    const height = index % 3 === 0 ? 240 : 180;
    
    return (
      <TouchableOpacity
        style={[styles.postCard, { height, margin: 4 }]}
        onPress={() => {
            if (item.postType === 'video') {
                   const reelData = [{
                      id: item.id,
                      videoUrl: item.videoUrl || '',
                      user: item.user,
                      description: item.title || item.description || '',
                      likes: String(item.likesCount),
                      comments: String(item.commentsCount),
                      shares: '0',
                      favorites: '0',
                      music: 'Original Audio',
                      isLiked: false,
                      taggedProduct: item.taggedProduct
                   }];
                     navigation.navigate('Reels', { reelsData: reelData, initialIndex: 0, title: activeSubTab });
                } else {
                    navigation.navigate('PostDetail', { post: item, headerTitle: activeSubTab });
                }
        }}
        activeOpacity={0.9}
      >
        <CachedImage
          uri={item.imageUrl}
          style={StyleSheet.absoluteFill}
        />
        {item.postType === 'video' && (
            <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, padding: 6 }}>
                 <Play size={16} color="white" fill="white" />
            </View>
        )}
        <View style={styles.postOverlay}>
          <Text style={styles.postTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.postFooter}>
            {item.taggedProduct && (
              <View style={styles.productTag}>
                <ShoppingBag size={10} color="white" />
                <Text style={styles.productTagText} numberOfLines={1}>
                  {item.taggedProduct.name}
                </Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <CachedImage uri={item.user?.avatar || 'https://via.placeholder.com/50'} style={styles.userAvatar} />
              <Text style={styles.username} numberOfLines={1}>{item.user?.username || 'User'}</Text>
            </View>
            <View style={styles.likeContainer}>
              <Text style={{ fontSize: 12 }}>❤️</Text>
              <Text style={styles.likeCount}>{item.likesCount}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
    }, [navigation, CachedImage, activeSubTab]);

  const ListHeader = useCallback(() => (
    <View style={{ paddingBottom: 10 }}>
      {/* Stories Section */}
      {activeSubTab === 'For You' && (
        <View style={styles.storiesSection}>
          <FlashList
            horizontal
            data={displayStories}
            renderItem={renderStory}
            estimatedItemSize={72}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesContent}
          />
        </View>
      )}

      {/* Local Banner */}
      {activeSubTab === 'Local' && (
         <View style={styles.localContainer}>
          <View style={styles.bannerContainer}>
            <Text style={styles.bannerTitle}>Discover Local</Text>
            <Text style={styles.bannerSubtitle}>Find the best places around you</Text>
            <TouchableOpacity style={styles.bannerButton} onPress={() => navigation.navigate('Local')}>
              <Text style={styles.bannerButtonText}>Explore Map</Text>
              <ArrowRight size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.sectionTitle}>Featured Places</Text>
          <View style={{ height: 160 }}>
            <FlashList
                horizontal
                data={[1, 2, 3]}
                estimatedItemSize={160}
                renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.featuredLocalCard} 
                  onPress={() => navigation.navigate('PlaceDetail', { placeId: String(item), name: `Local Spot ${item}` })}
                >
                    <CachedImage uri={`https://picsum.photos/200/200?random=${Number(item) + 10}`} style={styles.featuredLocalImage} />
                    <View style={styles.featuredLocalInfo}>
                    <Text style={styles.featuredLocalName}>Local Spot {item}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MapPin size={12} color={colors.textMuted} />
                        <Text style={styles.featuredLocalDistance}>0.{Number(item) + 2} km</Text>
                    </View>
                    </View>
                </TouchableOpacity>
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 10 }}
            />
          </View>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
        </View>
      )}

      {/* Community Banner */}
      {activeSubTab === 'Community' && (
        <View style={styles.localContainer}>
          <View style={styles.bannerContainer}>
            <Text style={styles.bannerTitle}>Join the Conversation</Text>
            <Text style={styles.bannerSubtitle}>Connect with people who share your interests</Text>
            <TouchableOpacity style={styles.bannerButton} onPress={() => navigation.navigate('Communities')}>
              <Text style={styles.bannerButtonText}>Find Communities</Text>
              <ArrowRight size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionTitle}>Trending Communities</Text>
           <View style={{ height: 160 }}>
            <FlashList
                horizontal
                data={[1, 2, 3]}
                estimatedItemSize={160}
                renderItem={({ item }) => (
                <TouchableOpacity 
                    style={styles.featuredCommunityCard} 
                    onPress={() => navigation.navigate('CommunityDetail', { communityId: item, name: `Interest Group ${item}` })}
                >
                    <CachedImage uri={`https://picsum.photos/200/200?random=${Number(item) + 20}`} style={styles.featuredCommunityImage} />
                    <View style={styles.featuredCommunityInfo}>
                    <Text style={styles.featuredCommunityName}>Interest Group {item}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Users size={12} color={colors.textMuted} />
                        <Text style={styles.featuredCommunityMembers}>{10 + Number(item)}K Members</Text>
                    </View>
                    </View>
                </TouchableOpacity>
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 10 }}
            />
           </View>
           <Text style={styles.sectionTitle}>Community Posts</Text>
        </View>
      )}
    </View>
  ), [activeSubTab, displayStories, renderStory, navigation, CachedImage]);

  // If active tab is Explore, render ExploreScreen directly
  if (activeTab === 'Explore') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.iconButton}>
            <Menu size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.tabContainer}>
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => {
                  if (tab === 'Reels') navigation.navigate('Reels');
                  else setActiveTab(tab);
                }}
                style={styles.tabButton}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                {activeTab === tab && <View style={styles.activeTabIndicator} />}
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Search')}>
            <Search size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <ExploreScreen />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => setSidebarVisible(true)}
        >
          <Menu size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.tabContainer}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                if (tab === 'Reels') {
                  navigation.navigate('Reels');
                } else {
                  setActiveTab(tab);
                }
              }}
              style={styles.tabButton}
            >
              <Text style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText
              ]}>
                {tab}
              </Text>
              {activeTab === tab && <View style={styles.activeTabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.navigate('Search')}
        >
          <Search size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Sub Tabs */}
      {activeTab === 'Feed' && (
        <View style={styles.subTabContainer}>
           <FlashList
            horizontal
            data={SUB_TABS}
            estimatedItemSize={80}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
               <TouchableOpacity
                onPress={() => setActiveSubTab(item as string)}
                style={styles.subTabButton}
              >
                <Text style={[
                  styles.subTabText,
                  activeSubTab === item && styles.activeSubTabText
                ]}>
                  {item as string}
                </Text>
                {activeSubTab === item && <View style={styles.activeSubTabIndicator} />}
              </TouchableOpacity>
            )}
           />
        </View>
      )}

      {/* Main Content */}
      {activeTab === 'Feed' ? (
        <View style={styles.feedWrapper}>
          <MasonryFlashList
            data={activePosts}
            numColumns={2}
            renderItem={renderPost}
            estimatedItemSize={220}
            ListHeaderComponent={ListHeader}
            onRefresh={onRefresh}
            refreshing={refreshing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 80 }}
            onEndReached={loadMorePosts}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              !isPostsLoading ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No posts found</Text>
                </View>
              ) : null
            }
          />
        </View>
      ) : (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: colors.textMuted }}>Select a feed</Text>
         </View>
      )}
      <SidebarMenu visible={isSidebarVisible} onClose={() => setSidebarVisible(false)} />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    zIndex: 10,
  },
  iconButton: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  tabButton: {
    paddingVertical: 4,
    position: 'relative',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textMuted,
  },
  activeTabText: {
    color: colors.text,
    fontWeight: 'bold',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -8,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.primary,
  },
  subTabContainer: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 8,
    height: 48, // Fixed height for FlashList
  },
  subTabButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginHorizontal: 4,
  },
  subTabText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  activeSubTabText: {
    color: colors.text,
    fontWeight: '700',
  },
  activeSubTabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: colors.primary,
  },
  storiesSection: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 12,
    height: 100,
  },
  storiesContent: {
    paddingHorizontal: 8,
  },
  storyContainer: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 72,
  },
  storyRing: {
    width: 70,
    height: 70,
    borderRadius: 35,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addStoryRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginBottom: 2
  },
  addStoryPlus: {
    fontSize: 28,
    color: colors.textMuted,
    fontWeight: '300',
  },
  storyImageContainer: {
    backgroundColor: colors.background,
    padding: 2,
    borderRadius: 33,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 31,
  },
  storyUsername: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  feedWrapper: {
    flex: 1,
  },
  postCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    position: 'relative',
  },
  postOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.4)', // Darker overlay for text readability
  },
  postTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 8,
    lineHeight: 18,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8
  },
  userAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#fff'
  },
  username: {
    fontSize: 11,
    color: colors.white,
    flex: 1,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10
  },
    likeCount: {
      fontSize: 11,
      color: colors.white,
      marginLeft: 4,
      fontWeight: '600'
    },
    productTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.6)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      marginBottom: 4,
      maxWidth: '100%',
    },
    productTagText: {
      color: 'white',
      fontSize: 10,
      fontWeight: '600',
      marginLeft: 4,
    },

  // Local & Community Styles
  localContainer: {
    padding: 16,
  },
  bannerContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  bannerTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bannerSubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    marginBottom: 16,
  },
  bannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    gap: 8,
  },
  bannerButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    marginTop: 8
  },
  featuredLocalCard: {
    width: 150,
    height: 150,
    marginRight: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  featuredLocalImage: {
    width: '100%',
    height: 100,
  },
  featuredLocalInfo: {
    padding: 8,
  },
  featuredLocalName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  featuredLocalDistance: {
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
  },
  featuredCommunityCard: {
    width: 150,
    height: 150,
    marginRight: 12,
    backgroundColor: colors.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  featuredCommunityImage: {
    width: '100%',
    height: 100,
  },
  featuredCommunityInfo: {
    padding: 8,
  },
  featuredCommunityName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  featuredCommunityMembers: {
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center'
  },
  emptyText: {
    color: colors.textMuted
  }
});
