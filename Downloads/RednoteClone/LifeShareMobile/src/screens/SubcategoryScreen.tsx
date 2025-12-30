

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../theme/colors';
import { postsApi } from '../services/api';
import { Post } from '../types';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 32) / 2 - 5;

export default function SubcategoryScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const category = route.params?.category || { name: 'Explore', icon: '✨', tag: 'all' };

  // Fetch posts
  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const res = await postsApi.getAll();
      return res.data;
    }
  });

  // Filter posts based on category tag
  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    if (!category.tag || category.tag === 'all') return posts;

    const tag = category.tag.toLowerCase();
    return posts.filter(post => {
      // Check tags
      if (post.tags && post.tags.some(t => t.toLowerCase().includes(tag))) return true;
      // Check title/desc
      if (post.title?.toLowerCase().includes(tag)) return true;
      if (post.description?.toLowerCase().includes(tag)) return true;
      return false;
    });
  }, [posts, category]);

  const renderPost = ({ item, index }: { item: Post, index: number }) => (
    <TouchableOpacity
      style={[styles.postCard, { height: index % 3 === 0 ? 240 : 180 }]}
      onPress={() => navigation.navigate('PostDetail', { post: item, headerTitle: category.name })}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.6)']}
        style={styles.postOverlay}
      >
        <Text style={styles.postTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.postFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={{ uri: item.user?.avatar || 'https://via.placeholder.com/30' }} style={styles.avatar} />
            <Text style={styles.username} numberOfLines={1}>{item.user?.username}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="heart-outline" size={12} color="white" />
            <Text style={styles.likes}>{item.likesCount || 0}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {category.icon} {category.name}
        </Text>
        <TouchableOpacity>
          <Ionicons name="search" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Tags/Sub-filters (Mock for now) */}
      <View style={styles.tagsContainer}>
        {['All', 'Trending', 'New', 'Top Rated'].map((tag, index) => (
          <TouchableOpacity key={tag} style={[styles.tagChip, index === 0 && styles.activeTagChip]}>
            <Text style={[styles.tagText, index === 0 && styles.activeTagText]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Feed */}
      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridColumnWrapper}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No posts found for {category.name}</Text>
          </View>
        }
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  tagsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTagChip: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  tagText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  activeTagText: {
    color: colors.white,
  },
  gridContent: {
    padding: 16,
    paddingTop: 8,
  },
  gridColumnWrapper: {
    justifyContent: 'space-between',
  },
  postCard: {
    width: COLUMN_WIDTH,
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  postImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  postOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    paddingTop: 40,
  },
  postTitle: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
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
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'white',
  },
  username: {
    color: 'white',
    fontSize: 10,
    maxWidth: 60,
  },
  likes: {
    color: 'white',
    fontSize: 10,
    marginLeft: 4,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  }
});


