import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi, usersApi } from '../services/api';
import { colors } from '../theme/colors';
import { ArrowLeft, Search, X } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function ConnectionsScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { userId, initialTab = 'followers', username } = route.params;
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');

  const queryClient = useQueryClient();

  // Get current user to check if I am following these people
  const { data: currentUser } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await authApi.getMe();
      return res.data;
    },
    staleTime: 5 * 60 * 1000
  });

  const { data: followers, isLoading: isLoadingFollowers } = useQuery({
    queryKey: ['followers', userId],
    queryFn: async () => {
      const res = await usersApi.getFollowers(userId);
      return res.data;
    },
  });

  const { data: following, isLoading: isLoadingFollowing } = useQuery({
    queryKey: ['following', userId],
    queryFn: async () => {
      const res = await usersApi.getUserFollowing(userId);
      return res.data;
    },
  });

  const followMutation = useMutation({
    mutationFn: async ({ id, isFollowing }: { id: string; isFollowing: boolean }) => {
      if (!currentUser?.id) return;
      if (isFollowing) {
        await usersApi.unfollow(id, currentUser.id);
      } else {
        await usersApi.follow(id, currentUser.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followers'] });
      queryClient.invalidateQueries({ queryKey: ['following'] });
      queryClient.invalidateQueries({ queryKey: ['me'] }); // Update my own counts
    },
  });

  const renderUserItem = ({ item }: { item: any }) => {
    const isMe = item.id === currentUser?.id;

    return (
      <TouchableOpacity 
        style={styles.userItem}
        onPress={() => (navigation as any).push('UserProfile', { userId: item.id })}
      >
        <Image source={{ uri: item.avatar || item.profileImageUrl || 'https://via.placeholder.com/50' }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <Text style={styles.username}>{item.username}</Text>
          <Text style={styles.displayName}>{item.displayName}</Text>
        </View>
        
        {!isMe && (
           <TouchableOpacity
             style={[styles.followBtn, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}
             onPress={() => {
               (navigation as any).push('UserProfile', { userId: item.id });
             }}
           >
             <Text style={[styles.followBtnText, { color: colors.text }]}>View</Text>
           </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const users = activeTab === 'followers' ? followers : following;
  const filteredUsers = users?.filter((u: any) => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.displayName?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const isLoading = activeTab === 'followers' ? isLoadingFollowers : isLoadingFollowing;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{username}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'followers' && styles.activeTab]}
          onPress={() => setActiveTab('followers')}
        >
          <Text style={[styles.tabText, activeTab === 'followers' && styles.activeTabText]}>
             {followers ? followers.length : 0} Followers
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'following' && styles.activeTab]}
          onPress={() => setActiveTab('following')}
        >
          <Text style={[styles.tabText, activeTab === 'following' && styles.activeTabText]}>
            {following ? following.length : 0} Following
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <X size={16} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item: any) => item.id}
          renderItem={renderUserItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          }
        />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.text,
    marginBottom: -1, 
  },
  tabText: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '600',
  },
  activeTabText: {
    color: colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: 16,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: colors.surface,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  displayName: {
    fontSize: 14,
    color: colors.textMuted,
  },
  followBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  followBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
  }
});
