// Removed duplicate import
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
  ViewToken,
  Modal,
  TouchableWithoutFeedback,
  Animated,
  Share,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { ReelItem } from '../components/Reels/ReelItem';
import { ReelCommentSheet } from '../components/Reels/ReelCommentSheet';
import ReportModal from '../components/ReportModal';
import ContentPreferencesModal from '../components/Reels/ContentPreferencesModal';
import { postsApi, reelsApi } from '../services/api';
import * as Haptics from 'expo-haptics';



interface ReelData {
  id: string;
  videoUrl: string;
  user: { username: string; avatar: string };
  description: string;
  likes: string;
  comments: string;
  shares: string;
  favorites: string;
  music: string;
  isLiked: boolean;
  taggedProduct?: {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  };
}

// Mock data for different tabs
const TRENDING_REELS = [
  {
    id: '1',
    videoUrl: 'https://videos.pexels.com/video-files/3692636/3692636-hd_1080_1920_30fps.mp4',
    user: { id: '101', username: 'dance_queen', avatar: 'https://ui-avatars.com/api/?name=Dance+Queen&background=random' },
    description: 'Learning this new dance! 💃 Shoutout to @mike_dancer for teaching me! #dance #viral #trending',
    likes: '1.2M',
    comments: '4.5K',
    shares: '12K',
    favorites: '85K',
    music: 'Original Audio - dance_queen',
    isLiked: false,
    isBookmarked: false,
    taggedUsers: [
      { id: '201', username: 'mike_dancer', avatar: 'https://ui-avatars.com/api/?name=Mike&background=random' },
      { id: '202', username: 'sarah_moves', avatar: 'https://ui-avatars.com/api/?name=Sarah&background=random' },
    ],
  },
  {
    id: '2',
    videoUrl: 'https://videos.pexels.com/video-files/1409899/1409899-hd_1080_1920_30fps.mp4',
    user: { id: '102', username: 'travel_guy', avatar: 'https://ui-avatars.com/api/?name=Travel+Guy&background=random' },
    description: 'Sunset in Bali 🌅 Best trip ever with @emma_adventures! #travel #bali #trending',
    likes: '850K',
    comments: '2.1K',
    shares: '5.2K',
    favorites: '30K',
    music: 'Sunset Vibes - Chill Beats',
    isLiked: true,
    isBookmarked: false,
    taggedUsers: [
      { id: '203', username: 'emma_adventures', avatar: 'https://ui-avatars.com/api/?name=Emma&background=random' },
    ],
  },
  {
    id: '3',
    videoUrl: 'https://videos.pexels.com/video-files/4114797/4114797-hd_1080_1920_30fps.mp4',
    user: { id: '103', username: 'foodie_lisa', avatar: 'https://ui-avatars.com/api/?name=Foodie+Lisa&background=random' },
    description: 'Best pasta ever! 🍝 Recipe from @chef_marco #foodie #pasta #viral',
    likes: '500K',
    comments: '1.2K',
    shares: '3K',
    favorites: '15K',
    music: 'Italian Cooking - Chef Mode',
    isLiked: false,
    isBookmarked: false,
    taggedUsers: [
      { id: '204', username: 'chef_marco', avatar: 'https://ui-avatars.com/api/?name=Marco&background=random' },
    ],
  },
];

const FOLLOWING_REELS = [
  {
    id: '4',
    videoUrl: 'https://videos.pexels.com/video-files/5752729/5752729-hd_1080_1920_30fps.mp4',
    user: { id: '104', username: 'fitness_mike', avatar: 'https://ui-avatars.com/api/?name=Fitness+Mike&background=random' },
    description: 'Morning workout routine 💪 #fitness #gym #motivation',
    likes: '234K',
    comments: '1.8K',
    shares: '4.2K',
    favorites: '12K',
    music: 'Original Audio - fitness_mike',
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: '5',
    videoUrl: 'https://videos.pexels.com/video-files/3571264/3571264-hd_1080_1920_30fps.mp4',
    user: { id: '105', username: 'art_sarah', avatar: 'https://ui-avatars.com/api/?name=Art+Sarah&background=random' },
    description: 'New painting process 🎨 #art #painting #creative',
    likes: '156K',
    comments: '890',
    shares: '2.1K',
    favorites: '8K',
    music: 'Lo-Fi Beats - Study Session',
    isLiked: true,
    isBookmarked: false,
  },
];

const FRIENDS_REELS = [
  {
    id: '6',
    videoUrl: 'https://videos.pexels.com/video-files/4434242/4434242-hd_1080_1920_30fps.mp4',
    user: { id: '106', username: 'bestie_emma', avatar: 'https://ui-avatars.com/api/?name=Emma&background=random' },
    description: 'Beach day with the squad! 🏖️ #friends #summer #vibes',
    likes: '45K',
    comments: '320',
    shares: '890',
    favorites: '2.1K',
    music: 'Summer Hits - Beach Party',
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: '7',
    videoUrl: 'https://videos.pexels.com/video-files/4536422/4536422-hd_1080_1920_30fps.mp4',
    user: { id: '107', username: 'college_buddy', avatar: 'https://ui-avatars.com/api/?name=Jake&background=random' },
    description: 'Late night study session 📚 #college #studylife',
    likes: '12K',
    comments: '156',
    shares: '234',
    favorites: '890',
    music: 'Original Audio - college_buddy',
    isLiked: true,
    isBookmarked: false,
  },
];

const TABS = ['Following', 'Friends', 'Trending'];

// Map tab names to API feed types
const TAB_TO_FEED_TYPE: Record<string, 'following' | 'friends' | 'trending'> = {
  'Following': 'following',
  'Friends': 'friends',
  'Trending': 'trending',
};

// Get reels for tab - uses mock data as fallback
const getReelsForTab = (tab: string) => {
  switch (tab) {
    case 'Following':
      return FOLLOWING_REELS;
    case 'Friends':
      return FRIENDS_REELS;
    case 'Trending':
    default:
      return TRENDING_REELS;
  }
};

// Fetch reels from API
const fetchReelsFromAPI = async (feedType: 'following' | 'friends' | 'trending', page = 1) => {
  try {
    const response = await reelsApi.getFeed(feedType, page, 10);
    // Ensure we return an array
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    return null;
  } catch (error) {
    console.log('API Fetch Error (Reels):', error);
    return null;
  }
};

import { useReelsFeed } from '../hooks/useReelsFeed';
import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Smile, Image as ImageIcon, Maximize2, Minimize2, MoveDiagonal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// ... existing imports ...

// ... existing code ...

export default function ReelsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initialIndex = route.params?.initialIndex ?? 0;
  const passedReels = route.params?.reelsData;

  const [activeTab, setActiveTab] = useState('Trending');
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isMuted, setIsMuted] = useState(true);
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const [shouldFocusInput, setShouldFocusInput] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isUIHidden, setIsUIHidden] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();
  
  const toggleSpeed = () => {
    const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setPlaybackSpeed(speeds[nextIndex]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  
  const tabIndicatorPosition = useRef(new Animated.Value(2)).current; // Start at Trending (index 2)

  // React Query Hook
  const feedType = TAB_TO_FEED_TYPE[activeTab];
  const { 
    data, 
    fetchNextPage, 
    hasNextPage, 
    isLoading: isQueryLoading, 
    isFetchingNextPage, 
    refetch, 
    isRefetching 
  } = useReelsFeed(feedType);

  // Derive reels from Query or Route Params or Fallback
  const reels = useMemo(() => {
    if (passedReels) return passedReels;
    
    // If we have server data, use it
    if (data?.pages && data.pages.some(page => page.length > 0)) {
      return data.pages.flat();
    }
    
    // Fallback to Mocks immediately so screen is never blank
    // We only want to show spinner if we strictly want to block UI, but for Reels, instant is better.
    return getReelsForTab(activeTab);
  }, [data, passedReels, activeTab]);

  // Only show full screen loader if we have NO content at all (should rarely happen with fallback)
  const isLoading = isQueryLoading && !passedReels && reels.length === 0;

  // Animate tab indicator
  const animateTabIndicator = (tabIndex: number) => {
    Animated.spring(tabIndicatorPosition, {
      toValue: tabIndex,
      friction: 8,
      tension: 100,
      useNativeDriver: false,
    }).start();
  };

  // Handle tab change
  const handleTabChange = (tab: string) => {
    const tabIndex = TABS.indexOf(tab);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    animateTabIndicator(tabIndex);
    setActiveTab(tab);
    // React Query handles the fetching automatically when feedType changes
    // But we might want to reset scroll
    setCurrentIndex(0);
  };

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!passedReels) {
      refetch().then(() => showToast('Feed refreshed'));
    }
  }, [passedReels, refetch]);

  // Load more (infinite scroll)
  const handleLoadMore = useCallback(() => {
    if (passedReels) return;
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, passedReels, fetchNextPage]);

  // Initial fetch/mount logic
  // React Query handles fetching, but we ensure tab indicator is set
  useEffect(() => {
    const initialTabIndex = TABS.indexOf(activeTab);
    tabIndicatorPosition.setValue(initialTabIndex);
  }, []);

  // Initialize tab indicator position
  useEffect(() => {
    const initialTabIndex = TABS.indexOf(activeTab);
    tabIndicatorPosition.setValue(initialTabIndex);
  }, []);

  // More Options State
  const [moreOptionsVisible, setMoreOptionsVisible] = useState(false);
  const hideUICallbackRef = useRef<((val: boolean) => void) | null>(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [preferencesModalVisible, setPreferencesModalVisible] = useState(false);
  
  // Toast State
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastOpacity = useRef(new Animated.Value(0)).current;

  // Calculate container height based on layout
  const [containerHeight, setContainerHeight] = useState(0);

  // Show toast notification
  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(toastOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setToastVisible(false));
  };

  // Handle Interested - Algorithm learns to show more like this
  const handleInterested = async () => {
    const currentReel = reels[currentIndex];
    
    // Safety check just in case
    if (!currentReel || !currentReel.id) {
       return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await postsApi.markInterested(currentReel.id);
      showToast("We'll show you more content like this");
      setMoreOptionsVisible(false);
    } catch (error) {
      console.error('Failed to mark interested:', error);
      showToast("We'll show you more content like this");
      setMoreOptionsVisible(false);
    }
  };

  // Handle Not Interested - Algorithm learns to show less like this
  const handleNotInterested = async () => {
    const currentReel = reels[currentIndex];
     // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await postsApi.markNotInterested(currentReel.id);
      showToast("We'll show you less content like this");
      setMoreOptionsVisible(false);
      // Skip to next reel
      if (currentIndex < reels.length - 1) {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      }
    } catch (error) {
      console.error('Failed to mark not interested:', error);
      showToast("We'll show you less content like this");
      setMoreOptionsVisible(false);
      if (currentIndex < reels.length - 1) {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      }
    }
  };

  // Handle Add to Favorites
  const handleAddToFavorites = async () => {
    const currentReel = reels[currentIndex];
     // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await postsApi.addToFavorites(currentReel.id);
      showToast('Added to Favorites');
      setMoreOptionsVisible(false);
      // Optional: refetch or invalidate to update UI
    } catch (error) {
      console.error('Failed to add to favorites:', error);
      showToast('Failed to add to favorites');
      setMoreOptionsVisible(false);
    }
  };

  // Handle Save
  const handleSave = async () => {
    const currentReel = reels[currentIndex];
    // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await postsApi.save(currentReel.id);
      showToast('Saved to your collection');
      setMoreOptionsVisible(false);
    } catch (error) {
      console.error('Failed to save:', error);
      showToast('Failed to save');
      setMoreOptionsVisible(false);
    }
  };

  // Handle Remix (Duet/Stitch)
  const handleRemix = () => {
    const currentReel = reels[currentIndex];
    // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMoreOptionsVisible(false);
    // Navigate to create screen with duet/stitch mode
    navigation.navigate('Create', { 
      mode: 'remix', 
      originalPostId: currentReel.id,
      originalVideoUrl: currentReel.videoUrl 
    });
  };

  // Handle Share
  const handleShareAction = async () => {
    const currentReel = reels[currentIndex];
     // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }

    try {
      setMoreOptionsVisible(false);
      await Share.share({
        message: `Check out this reel by @${currentReel.user.username}! ${currentReel.description}`,
      });
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  const toggleMute = () => setIsMuted(!isMuted);

  const [showSheetDescription, setShowSheetDescription] = useState(false);

  const toggleComments = (id: string | null, shouldFocus: boolean = false, showDesc: boolean = false) => {
    setOpenCommentId(id);
    setShouldFocusInput(shouldFocus);
    setShowSheetDescription(showDesc);
  };

  // Handle Like - toggle like state and call API
  const handleLike = async (id: string) => {
    const reel = reels.find((r: any) => r.id === id);
    const wasLiked = reel?.isLiked;
    
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (wasLiked) {
        await postsApi.unlike(id);
      } else {
        await postsApi.like(id);
      }
      // Invalidation would go here
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  // Handle Share - open native share sheet
  const handleShare = async (id: string) => {
    const reel = reels.find((r: any) => r.id === id);
    if (!reel) return;
    
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Share.share({
        message: `Check out this reel by @${reel.user.username}! ${reel.description}`,
      });
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  // Handle Bookmark/Save - toggle bookmark state and call API
  const handleBookmark = async (id: string) => {
    const reel = reels.find((r: any) => r.id === id);
    const wasBookmarked = reel?.isBookmarked;
    
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      if (wasBookmarked) {
        await postsApi.unsave(id);
        showToast('Removed from saved');
      } else {
        await postsApi.save(id);
        showToast('Saved to your collection');
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
    }
  };

  const handleUserPress = (userId: string) => {
    navigation.navigate('Profile', { userId });
  };

  // Handle music press - navigate to audio/sound page
  const handleMusicPress = (music: string) => {
    const currentReel = reels[currentIndex];
     // Safety check
    if (!currentReel || !currentReel.id) {
       return;
    }
    // Navigate to Audio screen showing all reels using this sound
    navigation.navigate('Audio', { 
      audioName: music,
      audioId: currentReel.id,
      originalCreator: currentReel.user.username,
      creatorAvatar: currentReel.user.avatar,
    });
  };

  const handleMoreOptions = () => {
    setMoreOptionsVisible(true);
  };

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    []
  );

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const renderReel = ({ item, index }: { item: ReelData; index: number }) => (
    <ReelItem
      item={item}
      isCommentsOpen={openCommentId === item.id}
      toggleComments={toggleComments}
      containerHeight={containerHeight}
      isMuted={isMuted}
      toggleMute={toggleMute}
      onMoreOptions={handleMoreOptions}
      shouldPlay={index === currentIndex && !openCommentId}
      onLike={handleLike}
      onShare={handleShare}
      onBookmark={handleBookmark}
      onUserPress={handleUserPress}
      onMusicPress={handleMusicPress}
      playbackSpeed={playbackSpeed}
      isUIHidden={isUIHidden}
    />
  );

  if (containerHeight === 0) {
    return (
        <View style={styles.container} onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Header Overlay */}
      {!openCommentId && !isUIHidden && (
        <SafeAreaView style={styles.headerOverlay}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={26} color={colors.white} />
        </TouchableOpacity>

        <View style={styles.tabsContainer}>
          {route.params?.initialIndex !== undefined ? (
            <Text style={[styles.tabText, styles.activeTabText]}>
              {route.params?.title || 'Explore'}
            </Text>
          ) : (
            <>
              {TABS.map((tab, index) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => handleTabChange(tab)}
                  style={styles.tabButton}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                    {tab}
                  </Text>
                  {activeTab === tab && <View style={styles.activeTabIndicator} />}
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>

        <TouchableOpacity style={styles.headerButton} onPress={() => navigation.navigate('Search', { type: 'reels' })}>
          <Ionicons name="search" size={26} color={colors.white} />
        </TouchableOpacity>
      </SafeAreaView>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      )}

      {/* Full Screen Vertical Reels */}
      <FlatList
        ref={flatListRef}
        data={reels}
        renderItem={renderReel}
        keyExtractor={(item) => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        initialScrollIndex={initialIndex}
        onScrollToIndexFailed={info => {
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: false });
          });
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.white}
            colors={[colors.primary]}
            progressBackgroundColor="#1a1a1a"
          />
        }
        initialNumToRender={1}
        maxToRenderPerBatch={3}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.loadMoreContainer}>
              <ActivityIndicator size="small" color={colors.white} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={[styles.emptyContainer, { height: containerHeight }]}>
              <Ionicons name="videocam-outline" size={64} color="rgba(255,255,255,0.3)" />
              <Text style={styles.emptyTitle}>No Reels Yet</Text>
              <Text style={styles.emptySubtitle}>
                {activeTab === 'Following' 
                  ? 'Follow creators to see their reels here'
                  : activeTab === 'Friends'
                  ? 'Add friends to see their reels'
                  : 'Check back later for trending content'}
              </Text>
              <TouchableOpacity style={styles.emptyButton} onPress={handleRefresh}>
                <Text style={styles.emptyButtonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* Comments Sheet */}
      <ReelCommentSheet
        visible={!!openCommentId}
        onClose={() => setOpenCommentId(null)}
        containerHeight={containerHeight}
        reelId={openCommentId}
        initialFocus={shouldFocusInput}
        description={(showSheetDescription && openCommentId) ? reels.find((r: ReelData) => r.id === openCommentId)?.description : undefined}
        taggedUsers={(showSheetDescription && openCommentId) ? reels.find((r: ReelData) => r.id === openCommentId)?.taggedUsers : undefined}
        user={openCommentId ? reels.find((r: ReelData) => r.id === openCommentId)?.user : undefined}
        onUserPress={(userId) => navigation.navigate('Profile', { userId })}
        onHashtagPress={(hashtag) => navigation.navigate('Search', { query: `#${hashtag}`, type: 'hashtag' })}
        playbackSpeed={playbackSpeed}
        onToggleSpeed={toggleSpeed}
      />

      {/* Report Modal */}
      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={async (reason, details) => {
           const currentReel = reels[currentIndex];
           if (!currentReel) return;
           try {
             await reelsApi.report(currentReel.id, reason);
             showToast('Report submitted. Thank you.');
           } catch (error) {
             console.error('Report failed:', error);
             showToast('Failed to submit report. Please try again.');
           }
        }}
        type="post"
      />

      {/* Content Preferences Modal */}
      <ContentPreferencesModal
        visible={preferencesModalVisible}
        onClose={() => setPreferencesModalVisible(false)}
        user={reels[currentIndex]?.user}
      />

      {/* Toast Notification */}
      {toastVisible && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* More Options Modal */}
      <Modal
        visible={moreOptionsVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setMoreOptionsVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMoreOptionsVisible(false)}>
          <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHandle} />
                  <TouchableOpacity 
                    style={styles.modalCloseButton} 
                    onPress={() => setMoreOptionsVisible(false)}
                  >
                    <Ionicons name="close" size={24} color="#fff" />
                  </TouchableOpacity>
                </View>

                {/* Quick Actions Row */}
              <View style={styles.quickActionsRow}>
                <TouchableOpacity style={styles.quickActionItem} onPress={handleSave}>
                  <View style={styles.quickActionCircle}>
                    <Ionicons name="bookmark-outline" size={24} color="#fff" />
                  </View>
                  <Text style={styles.quickActionLabel}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickActionItem} onPress={handleRemix}>
                  <View style={styles.quickActionCircle}>
                    <Ionicons name="git-compare-outline" size={24} color="#fff" />
                  </View>
                  <Text style={styles.quickActionLabel}>Remix</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickActionItem} onPress={handleShareAction}>
                  <View style={styles.quickActionCircle}>
                    <Ionicons name="share-social-outline" size={24} color="#fff" />
                  </View>
                  <Text style={styles.quickActionLabel}>Share</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              {/* List Actions - Instagram order */}
              <TouchableOpacity style={styles.modalOption} onPress={handleInterested}>
                <Ionicons name="heart-outline" size={24} color="#fff" />
                <Text style={styles.modalOptionText}>Interested</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={handleNotInterested}>
                <Ionicons name="eye-off-outline" size={24} color="#fff" />
                <Text style={styles.modalOptionText}>Not Interested</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={handleAddToFavorites}>
                <Ionicons name="star-outline" size={24} color="#fff" />
                <Text style={styles.modalOptionText}>Add to Favorites</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={() => {
                setMoreOptionsVisible(false);
                setTimeout(() => setReportModalVisible(true), 300);
              }}>
                <Ionicons name="flag-outline" size={24} color="#fff" />
                <Text style={styles.modalOptionText}>Report</Text>
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.modalOption} onPress={() => {
                setMoreOptionsVisible(false);
                setTimeout(() => setPreferencesModalVisible(true), 300);
              }}>
                <Ionicons name="options-outline" size={24} color="#fff" />
                <Text style={styles.modalOptionText}>Manage Content Preferences</Text>
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={styles.modalOption} onPress={() => setMoreOptionsVisible(false)}>
                <Text style={[styles.modalOptionText, { color: colors.error || 'red', marginLeft: 0, textAlign: 'center', width: '100%' }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Global Bottom Controls - Fixed at screen bottom */}
      {!openCommentId && reels.length > 0 && !isUIHidden && (
        <View style={[styles.bottomControlsWrapper, { bottom: insets.bottom + 4 }]}>
          {/* Input Pill */}
          <TouchableOpacity
            style={styles.inputPill}
            onPress={() => toggleComments(reels[currentIndex].id, true)}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Add a comment"
          >
            <Text style={styles.inputPlaceholder}>Say something...</Text>
            <View style={styles.inputIcons} accessibilityElementsHidden>
              <Text style={{ color: 'rgba(255,255,255,0.7)', marginRight: 12, fontSize: 18, fontWeight: '600' }}>@</Text>
              <Smile size={20} color="rgba(255,255,255,0.7)" style={{ marginRight: 12 }} />
              <ImageIcon size={20} color="rgba(255,255,255,0.7)" />
            </View>
          </TouchableOpacity>

          {/* Enlarge/Minimize Button */}
          <TouchableOpacity 
            style={styles.enlargeButton} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setIsUIHidden(!isUIHidden);
            }}
            accessibilityRole="button"
            accessibilityLabel={isUIHidden ? "Show controls" : "Hide controls"}
          >
            {isUIHidden ? (
              <Minimize2 size={20} color="white" />
            ) : (
              <Maximize2 size={20} color="white" />
            )}
          </TouchableOpacity>

          {/* Speed Control Button */}
          <TouchableOpacity 
            style={styles.speedButton} 
            onPress={toggleSpeed}
            accessibilityRole="button"
            accessibilityLabel={`Playback speed ${playbackSpeed}x`}
          >
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.speedText}>{playbackSpeed}x</Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 8, marginTop: 2 }}>SPEED</Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Clear Mode Tap to Restore */}
      {isUIHidden && !openCommentId && (
        <TouchableWithoutFeedback onPress={() => setIsUIHidden(false)}>
          <View style={[StyleSheet.absoluteFill, { zIndex: 150 }]} />
        </TouchableWithoutFeedback>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 28,
    paddingRight: 30,
    paddingTop: 10,
    paddingBottom: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 12,
    position: 'relative',
  },
  tabButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
    position: 'relative',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  activeTabText: {
    color: colors.white,
    fontWeight: '700',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -6,
    left: 8,
    right: 8,
    height: 3,
    backgroundColor: colors.white,
    borderRadius: 2,
    shadowColor: 'black',
    shadowOpacity: 0.5,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 }
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
  },
  loadMoreContainer: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
    width: '100%',
  },
  modalHandle: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#666',
  },
  modalCloseButton: {
    position: 'absolute',
    right: 0,
    padding: 4,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  modalOptionText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 15,
    fontWeight: '500',
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    marginTop: 10,
  },
  quickActionItem: {
    alignItems: 'center',
  },
  quickActionCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    color: '#fff',
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 10,
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  toastText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomControlsWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 160,
  },
  inputPill: {
    flex: 1,
    height: 36,
    backgroundColor: 'rgba(50,50,50,0.6)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginRight: 8,
    justifyContent: 'space-between'
  },
  inputPlaceholder: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  inputIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  enlargeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
