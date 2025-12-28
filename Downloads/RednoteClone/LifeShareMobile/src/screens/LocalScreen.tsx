import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Map, MapPin, Search, Star, MessageCircle, Heart, Navigation } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

import { useQuery } from '@tanstack/react-query';
import { postsApi } from '../services/api';

// Fallback if API fails
const MOCK_NEARBY_POSTS = [
  { id: '1', title: 'Best coffee in town ☕', imageUrl: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=500', distance: '0.5 km', user: { username: 'coffeelover', avatar: 'https://randomuser.me/api/portraits/women/40.jpg' }, likesCount: 234 },
  { id: '2', title: 'Hidden gem restaurant 🍝', imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=500', distance: '1.2 km', user: { username: 'foodie', avatar: 'https://randomuser.me/api/portraits/men/41.jpg' }, likesCount: 567 },
];

const nearbyPlaces = [
  { id: '1', name: 'Cafe Mocha', type: 'Cafe', distance: '0.3 km', rating: 4.5, image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500', open: true },
  { id: '2', name: 'Central Park', type: 'Park', distance: '0.7 km', rating: 4.8, image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=500', open: true },
  { id: '3', name: 'Art Gallery', type: 'Museum', distance: '1.5 km', rating: 4.3, image: 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=500', open: false },
];

export default function LocalScreen() {
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState('all');

  const { data: serverPosts } = useQuery({
    queryKey: ['local-posts'],
    queryFn: async () => {
      const res = await postsApi.getAll();
      return res.data;
    }
  });

  const nearbyPosts = serverPosts?.map((p: any) => ({
    id: p.id,
    title: p.title || p.description?.substring(0, 20) || 'Untitled',
    imageUrl: p.imageUrl || p.videoUrl || 'https://via.placeholder.com/200',
    distance: `${(Math.random() * 5).toFixed(1)} km`, // Mock distance
    user: {
      username: p.user?.username || 'user',
      avatar: p.user?.avatar || 'https://via.placeholder.com/40'
    },
    likesCount: p.likesCount || 0
  })) || MOCK_NEARBY_POSTS;

  const filters = [
    { id: 'all', label: 'All', icon: '🌍' },
    { id: 'food', label: 'Food', icon: '🍔' },
    { id: 'shopping', label: 'Shop', icon: '🛍️' },
    { id: 'fun', label: 'Fun', icon: '🎉' },
  ];

  const renderPost = ({ item, index }: { item: typeof nearbyPosts[0]; index: number }) => (
    <TouchableOpacity
      style={[styles.postCard, { marginLeft: index % 2 === 0 ? 0 : 8 }]}
      onPress={() => navigation.navigate('PostDetail', { post: item })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.6)']}
        style={styles.postGradient}
      />
      <View style={styles.distanceBadge}>
        <MapPin size={10} color={colors.white} />
        <Text style={styles.distanceText}>{item.distance}</Text>
      </View>
      <View style={styles.postContent}>
        <Text style={styles.postTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.postFooter}>
          <View style={styles.userInfo}>
            <Image source={{ uri: item.user.avatar }} style={styles.userAvatar} />
            <Text style={styles.username} numberOfLines={1}>{item.user.username}</Text>
          </View>
          <View style={styles.likeContainer}>
            <Heart size={14} color={colors.white} />
            <Text style={styles.likeCount}>{item.likesCount}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const leftColumn = nearbyPosts.filter((_, i) => i % 2 === 0);
  const rightColumn = nearbyPosts.filter((_, i) => i % 2 === 1);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.locationHeader}>
          <Text style={styles.locationLabel}>Current Location</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MapPin size={16} color={colors.primary} />
            <Text style={styles.locationText}>New York, USA</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.iconButton}>
          <Search size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        ListHeaderComponent={
          <>
            {/* Map Preview */}
            <View style={styles.mapPreviewContainer}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800' }}
                style={styles.mapImage}
              />
              <LinearGradient
                colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.4)']}
                style={styles.mapOverlay}
              >
                <TouchableOpacity
                  style={styles.mapButton}
                  onPress={() => (navigation as any).navigate('Map')}
                >
                  <Map size={16} color="white" style={{ marginRight: 6 }} />
                  <Text style={styles.mapButtonText}>Open Map View</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>

            {/* Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContainer}
            >
              {filters.map((filter) => (
                <TouchableOpacity
                  key={filter.id}
                  style={[styles.filterChip, activeFilter === filter.id && styles.filterChipActive]}
                  onPress={() => setActiveFilter(filter.id)}
                >
                  <Text style={styles.filterEmoji}>{filter.icon}</Text>
                  <Text style={[styles.filterText, activeFilter === filter.id && styles.filterTextActive]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Popular Places</Text>
                <TouchableOpacity>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={nearbyPlaces}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingLeft: 16 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.placeCard}
                    activeOpacity={0.9}
                    onPress={() => navigation.navigate('PlaceDetail', { place: item } as any)}
                  >
                    <Image source={{ uri: item.image }} style={styles.placeImage} />
                    <View style={styles.placeInfo}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.placeName} numberOfLines={1}>{item.name}</Text>
                        <View style={styles.ratingBadge}>
                          <Star size={10} color="white" fill="white" />
                          <Text style={styles.ratingText}>{item.rating}</Text>
                        </View>
                      </View>
                      <Text style={styles.placeType}>{item.type} • {item.distance}</Text>
                      {item.open ? (
                        <Text style={styles.openText}>Open Now</Text>
                      ) : (
                        <Text style={styles.closedText}>Closed</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>

            <Text style={[styles.sectionTitle, { paddingHorizontal: 16, marginTop: 8 }]}>Happening Nearby</Text>
          </>
        }
        data={[1]} // Dummy data to render the feed grid
        renderItem={() => (
          <View style={styles.feedContainer}>
            <View style={styles.column}>
              {leftColumn.map((post, index) => renderPost({ item: post, index: index * 2 }))}
            </View>
            <View style={styles.column}>
              {rightColumn.map((post, index) => renderPost({ item: post, index: index * 2 + 1 }))}
            </View>
          </View>
        )}
        keyExtractor={() => 'feed'}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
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
  iconButton: {
    padding: 4,
  },
  locationHeader: {
    alignItems: 'center',
  },
  locationLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 4,
  },
  mapPreviewContainer: {
    height: 120,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
    opacity: 0.8,
  },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  mapButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  filterText: {
    color: colors.text,
    fontWeight: '500',
    fontSize: 13,
  },
  filterTextActive: {
    color: colors.white,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  seeAllText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  placeCard: {
    width: 160,
    backgroundColor: colors.card,
    borderRadius: 16,
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  placeImage: {
    width: '100%',
    height: 100,
  },
  placeInfo: {
    padding: 10,
  },
  placeName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '700',
    marginLeft: 2,
  },
  placeType: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
  },
  openText: {
    fontSize: 10,
    color: '#4CAF50',
    marginTop: 4,
    fontWeight: '500',
  },
  closedText: {
    fontSize: 10,
    color: colors.error,
    marginTop: 4,
    fontWeight: '500',
  },
  feedContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  column: {
    flex: 1,
  },
  postCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  postImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  postGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  distanceBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
  },
  distanceText: {
    color: colors.white,
    fontSize: 10,
    marginLeft: 4,
    fontWeight: '500',
  },
  postContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
  },
  postTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
  },
  userAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginRight: 4,
    borderWidth: 1,
    borderColor: 'white',
  },
  username: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.9)',
    maxWidth: 80,
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeCount: {
    fontSize: 10,
    color: 'white',
    marginLeft: 3,
  },
});
