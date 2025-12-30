import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TrendingUp, Sparkles, Play } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { postsApi } from '../services/api';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

const categories = [
  { id: '1', name: 'Fashion', icon: '👗', color: ['#FF9A9E', '#FECFEF'] as const, tag: 'fashion' },
  { id: '2', name: 'Food', icon: '🍕', color: ['#a18cd1', '#fbc2eb'] as const, tag: 'food' },
  { id: '3', name: 'Travel', icon: '✈️', color: ['#84fab0', '#8fd3f4'] as const, tag: 'travel' },
  { id: '4', name: 'Beauty', icon: '💄', color: ['#ff9a9e', '#fecfef'] as const, tag: 'beauty' },
  { id: '5', name: 'Tech', icon: '📱', color: ['#e0c3fc', '#8ec5fc'] as const, tag: 'tech' },
  { id: '6', name: 'Decor', icon: '🌿', color: ['#fa709a', '#fee140'] as const, tag: 'decor' },
  { id: '7', name: 'Fitness', icon: '💪', color: ['#fccb90', '#d57eeb'] as const, tag: 'fitness' },
  { id: '8', name: 'Art', icon: '🎨', color: ['#43e97b', '#38f9d7'] as const, tag: 'art' },
];

const trendingTopics = [
  '#SummerVibes', '#OOTD', '#FoodPorn', '#TravelDiaries',
  '#MakeupTutorial', '#HomeDecor', '#PetLovers', '#BookClub',
];

export default function ExploreScreen() {
  const navigation = useNavigation<any>();

  const { data: serverPosts, isLoading, isError } = useQuery({
    queryKey: ['explore-posts'],
    queryFn: async () => {
      try {
        const res = await postsApi.getAll(1, 20);
        return res.data;
      } catch (e) {
        console.error("Explore posts fetch error", e);
        throw e;
      }
    },
  });

  const trendingPosts = useMemo(() => {
    const defaultMocks = Array.from({ length: 6 }).map((_, i) => ({
      id: `mock-${i}`,
      imageUrl: `https://picsum.photos/300/400?random=${i + 50}`,
      videoUrl: 'https://videos.pexels.com/video-files/3692636/3692636-hd_1080_1920_30fps.mp4',
      title: 'Trending Post #' + (i + 1),
      user: 'lifeshare_user',
      height: 180,
      postType: i % 2 === 0 ? 'video' : 'image',
    }));

    if (Array.isArray(serverPosts)) {
      const realPosts = serverPosts.map((p: any, i: number) => ({
        id: p.id,
        imageUrl: p.imageUrl || 'https://picsum.photos/300/400?random=' + i,
        videoUrl: p.videoUrl || 'https://videos.pexels.com/video-files/3692636/3692636-hd_1080_1920_30fps.mp4',
        title: p.title || 'Untitled',
        user: p.user?.username || 'user',
        height: 160 + Math.random() * 80,
        postType: p.postType || 'image',
      }));
      
      // If we have very few real posts (e.g. just started dev), pad with mocks so grid looks good
      if (realPosts.length < 4) {
        return [...realPosts, ...defaultMocks.slice(0, 6 - realPosts.length)];
      }
      return realPosts;
    }
    
    return defaultMocks;
  }, [serverPosts]);

  const renderPostCard = (item: (typeof trendingPosts)[0]) => (
    <TouchableOpacity
      key={item.id}
      style={[styles.masonryCard, { height: item.height }]}
      onPress={() => {
        if (item.postType === 'video') {
          // Filter only videos for the Reels feed
          const videoPosts = trendingPosts.filter((p: any) => p.postType === 'video');

          const reelsData = videoPosts.map((p: any) => ({
            id: p.id,
            videoUrl: p.videoUrl,
            user: { username: p.user, avatar: 'https://via.placeholder.com/50' },
            description: p.title,
            likes: '0',
            comments: '0',
            shares: '0',
            favorites: '0',
            music: 'Original Audio',
            isLiked: false
          }));

          // Find index in the filtered list
          const selectedIndex = videoPosts.findIndex((p: any) => p.id === item.id);

          navigation.navigate('Reels', {
            initialIndex: selectedIndex !== -1 ? selectedIndex : 0,
            title: 'Explore',
            reelsData
          });
        } else {
          // Navigate to Post Detail feed for images
          const imagePosts = trendingPosts.filter((p: any) => p.postType !== 'video');
          const selectedIndex = imagePosts.findIndex((p: any) => p.id === item.id);

            navigation.navigate('PostDetail', {
              post: item,
              postsList: imagePosts,
              initialIndex: selectedIndex !== -1 ? selectedIndex : 0,
              headerTitle: 'Explore'
            });
        }
      }}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.masonryImage} />
      {item.postType === 'video' && (
        <View style={styles.playIconOverlay}>
          <Play size={24} color="white" fill="white" />
        </View>
      )}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.masonryOverlay}>
        <Text style={styles.masonryTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.masonryUser} numberOfLines={1}>
          @{item.user}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Categories - Horizontal Scroll */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Sparkles size={18} color={colors.primary} /> Categories
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesRow}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => navigation.navigate('Subcategory', { category })}
              >
                <LinearGradient
                  colors={category.color}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.categoryIcon}
                >
                  <Text style={styles.categoryEmoji}>{category.icon}</Text>
                </LinearGradient>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Trending Topics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <TrendingUp size={18} color={colors.primary} /> Trending
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicsContainer}>
            {trendingTopics.map((topic, index) => (
              <TouchableOpacity key={index} style={styles.topicChip}>
                <Text style={styles.topicText}>{topic}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Masonry Grid */}
        <View style={styles.feedSection}>
          <View style={styles.masonryRow}>
            <View style={styles.masonryColumn}>
              {trendingPosts.filter((_: any, i: number) => i % 2 === 0).map(renderPostCard)}
            </View>
            <View style={styles.masonryColumn}>
              {trendingPosts.filter((_: any, i: number) => i % 2 === 1).map(renderPostCard)}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  categoriesRow: {
    paddingRight: 16,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 16,
    width: 70,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryEmoji: {
    fontSize: 26,
  },
  categoryName: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
    textAlign: 'center',
  },
  topicsContainer: {
    paddingRight: 16,
  },
  topicChip: {
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  topicText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  feedSection: {
    padding: 16,
  },
  masonryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  masonryColumn: {
    width: COLUMN_WIDTH,
  },
  masonryCard: {
    borderRadius: 12,
    backgroundColor: colors.card,
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  masonryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  masonryOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    paddingTop: 30,
  },
  masonryTitle: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  masonryUser: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
  },
  playIconOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    padding: 4,
  }
});
