import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collectionsApi } from '../services/api';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - 48) / 2;

// Fallback Mock Data in case API fails or is empty
const MOCK_COLLECTIONS = [
  { id: '1', name: 'All Saved', count: 24, cover: 'https://picsum.photos/200/200?random=90', isDefault: true },
  { id: '2', name: 'Fashion', count: 8, cover: 'https://picsum.photos/200/200?random=91' },
];

const MOCK_SAVED_POSTS = Array.from({ length: 12 }, (_, i) => ({
  id: String(i + 1),
  imageUrl: `https://picsum.photos/300/300?random=${i + 100}`,
}));

export default function CollectionsScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'collections' | 'all'>('collections');

  // Fetch Collections
  const { data: serverCollections, isLoading: isLoadingCols } = useQuery({
    queryKey: ['collections'],
    queryFn: async () => {
      try {
        const res = await collectionsApi.getAll();
        return res.data;
      } catch (e) {
        return MOCK_COLLECTIONS;
      }
    }
  });

  // Fetch Saved Posts
  const { data: serverSavedPosts, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['saved-posts'],
    queryFn: async () => {
       try {
        const res = await collectionsApi.getSavedPosts();
        return res.data;
      } catch (e) {
        return MOCK_SAVED_POSTS;
      }
    }
  });

  const displayCollections = (serverCollections && serverCollections.length > 0) ? serverCollections : MOCK_COLLECTIONS;
  const displayPosts = serverSavedPosts?.map((p: any) => ({
      id: p.id,
      imageUrl: p.imageUrl || p.videoUrl || 'https://via.placeholder.com/150'
  })) || [];


  const renderCollection = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.collectionCard} activeOpacity={0.8}>
      <Image 
        source={{ uri: item.cover || 'https://via.placeholder.com/200' }} 
        style={styles.collectionCover} 
      />
      <View style={styles.collectionOverlay}>
        <Text style={styles.collectionName}>{item.name}</Text>
        <Text style={styles.collectionCount}>{item.count || item.postCount || 0} items</Text>
      </View>
      {item.isDefault && (
        <View style={styles.defaultBadge}>
          <Ionicons name="bookmark" size={14} color={colors.white} />
        </View>
      )}
    </TouchableOpacity>
  );

  const renderSavedPost = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.savedPost} 
      activeOpacity={0.8}
      onPress={() => (navigation as any).navigate('PostDetail', { post: item })}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.savedPostImage} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Saved</Text>
        <TouchableOpacity onPress={() => Alert.alert('New Collection', 'Feature coming soon!')}>
          <Ionicons name="add" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'collections' && styles.activeTab]}
          onPress={() => setActiveTab('collections')}
        >
          <Text style={[styles.tabText, activeTab === 'collections' && styles.activeTabText]}>
            Collections
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All Posts
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'collections' ? (
        isLoadingCols ? (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        ) : (
            <FlatList
            data={displayCollections}
            renderItem={renderCollection}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.collectionsGrid}
            columnWrapperStyle={styles.columnWrapper}
            ListFooterComponent={
                <TouchableOpacity style={styles.createCollection} onPress={() => Alert.alert('New Collection', 'Create a new collection to organize your saved posts.')}>
                <View style={styles.createIcon}>
                    <Ionicons name="add" size={32} color={colors.primary} />
                </View>
                <Text style={styles.createText}>New Collection</Text>
                </TouchableOpacity>
            }
            />
        )
      ) : (
        isLoadingPosts ? (
             <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        ) : (
            <FlatList
            data={displayPosts}
            renderItem={renderSavedPost}
            keyExtractor={(item) => item.id}
            numColumns={3}
            contentContainerStyle={styles.postsGrid}
            />
        )
      )}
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
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 15,
    color: colors.textMuted,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
  },
  collectionsGrid: {
    padding: 16,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  collectionCard: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  collectionCover: {
    width: '100%',
    height: '100%',
  },
  collectionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  collectionName: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  collectionCount: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  defaultBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createCollection: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  createText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  postsGrid: {
    padding: 1,
  },
  savedPost: {
    width: width / 3,
    height: width / 3,
    padding: 1,
  },
  savedPostImage: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
