import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
  RefreshControl,
  Alert,
  Switch,
  Modal,
  TouchableWithoutFeedback,
  Share
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi, usersApi, collectionsApi, setCurrentUserId } from '../services/api';
import { Post, User as UserType } from '../types';
import { colors } from '../theme/colors';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { MOCK_USER, SUGGESTED_USERS as MOCK_SUGGESTED_USERS, SuggestedUser } from '../services/mockData';
import {
  Settings,
  MoreHorizontal,
  LogOut,
  Edit2,
  Share2,
  Grid,
  Bookmark,
  Heart,
  Plus,
  ArrowLeft,
  Lock,
  Unlock,
  BarChart2,
  X,
  Menu,
  Scan,
  QrCode,
  PlaySquare,
  User,
  MessageCircle,
  Video,
  CheckCircle,
  Users
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const POST_SIZE = width / 3;

interface Highlight {
  id: string;
  name: string;
  icon: string;
}

const DEFAULT_HIGHLIGHTS: Highlight[] = [
  { id: '1', name: 'Travel', icon: '✈️' },
  { id: '2', name: 'Food', icon: '🍕' },
  { id: '3', name: 'Fashion', icon: '👗' },
  { id: '4', name: 'DIY', icon: '🎨' },
  { id: '5', name: 'Beauty', icon: '💄' },
  { id: '6', name: 'Fitness', icon: '💪' },
  { id: '7', name: 'Tech', icon: '📱' },
  { id: '8', name: 'Pets', icon: '🐶' },
  { id: '9', name: 'Music', icon: '🎵' },
];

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

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { user: authUser, logout, refreshUser: refreshAuthUser } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved' | 'liked' | 'tagged'>('posts');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [highlights, setHighlights] = useState(DEFAULT_HIGHLIGHTS);

  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const [suggestedUsers, setSuggestedUsers] = useState(MOCK_SUGGESTED_USERS);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

  const currentUser = authUser || MOCK_USER;

  // Data Fetching
  const { data: fetchedUserPosts, refetch: refetchPosts } = useQuery({
    queryKey: ['user-posts', currentUser.id],
    queryFn: async () => {
      const res = await usersApi.getPosts(currentUser.id);
      return res.data;
    },
    enabled: !!currentUser.id,
  });

  const { data: fetchedSavedPosts } = useQuery({
    queryKey: ['saved-posts', currentUser.id],
    queryFn: async () => {
      const res = await collectionsApi.getSavedPosts();
      return res.data;
    },
    enabled: !!currentUser.id,
  });

  const privacyMutation = useMutation({
    mutationFn: (isPrivate: boolean) => usersApi.updateProfile({ isPrivate: isPrivate ? 1 : 0 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', currentUser.id] });
      refreshAuthUser();
    },
  });

  const userPosts = Array.isArray(fetchedUserPosts) ? fetchedUserPosts : [];
  const savedPosts = Array.isArray(fetchedSavedPosts) ? fetchedSavedPosts : [];
  const likedPosts = userPosts.slice(1, 3);
  const reelsPosts = userPosts.filter(p => p.postType === 'video');
  const taggedPosts: Post[] = [];

  const displayPosts: Post[] = activeTab === 'posts' ? userPosts
    : activeTab === 'reels' ? reelsPosts
    : activeTab === 'saved' ? savedPosts
    : activeTab === 'liked' ? likedPosts
    : taggedPosts;

  const onRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshAuthUser(), refetchPosts()]);
    setIsRefreshing(false);
  };

  const renderPost = useCallback(({ item }: { item: Post }) => (
    <TouchableOpacity
      key={item.id}
      style={styles.postItem}
      onPress={() => navigation.navigate('PostDetail', { post: item, headerTitle: 'Posts' })}
    >
      {item.postType === 'video' ? (
        <View style={styles.postImage}>
           <Image source={{ uri: item.videoUrl || item.imageUrl }} style={styles.postImage} />
           <View style={{ position: 'absolute', top: 5, right: 5 }}>
              <PlaySquare size={16} color="white" />
           </View>
        </View>
      ) : (
        <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
      )}
    </TouchableOpacity>
  ), [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => setIsSidebarVisible(true)}>
            <Menu size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerCenter}>
           <Text style={styles.headerUsername}>{currentUser.username} {currentUser.isPrivate === 1 && <Lock size={12} color={colors.text} />}</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => (navigation as any).navigate('Scan')}
          >
            <QrCode size={22} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={async () => {
              try {
                await Share.share({
                  message: `Check out my profile on LifeShare! @${currentUser.username}`,
                });
              } catch (error) {
                console.log(error);
              }
            }}
          >
            <Share2 size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.contentContainer}>
          {/* Profile Info Row */}
          <View style={styles.profileHeader}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <Image source={{ uri: currentUser.avatar || 'https://via.placeholder.com/80' }} style={styles.avatar} />
              <View style={styles.editBadge}>
                <Edit2 size={10} color="white" />
              </View>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userPosts.length || currentUser.postsCount || 0}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <TouchableOpacity 
                style={styles.statItem}
                onPress={() => (navigation as any).navigate('Connections', { userId: currentUser.id, initialTab: 'followers', username: currentUser.username })}
              >
                <Text style={styles.statNumber}>{currentUser.followersCount || 1200}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.statItem}
                onPress={() => (navigation as any).navigate('Connections', { userId: currentUser.id, initialTab: 'following', username: currentUser.username })}
              >
                <Text style={styles.statNumber}>{currentUser.followingCount || 342}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Name & Bio */}
          <View style={styles.bioSection}>
            <Text style={styles.displayName}>{currentUser.displayName}</Text>
            <Text style={styles.bio}>{currentUser.bio || '✨ Living my best life | 📍 Exploring the world | 🎨 Creator'}</Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => (navigation as any).navigate('EditProfile', { user: currentUser })}
            >
              <Text style={styles.btnText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setIsSidebarVisible(true)}>
              <Settings size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

            {/* Suggested for you */}
            {suggestedUsers.length > 0 && (
              <View style={styles.suggestedSection}>
                  <View style={styles.suggestedHeader}>
                    <Text style={styles.suggestedTitle}>Suggested for you</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                      <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                  </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestedList}>
                    {suggestedUsers.map((u: SuggestedUser) => {
                      const isFollowing = followingIds.has(u.id);
                      
                      const handleFollow = () => {
                        if (isFollowing) {
                          setFollowingIds(prev => {
                            const newSet = new Set(prev);
                            newSet.delete(u.id);
                            return newSet;
                          });
                          usersApi.unfollow(u.id, currentUser.id).catch(() => {
                            setFollowingIds(prev => new Set(prev).add(u.id));
                          });
                        } else {
                          setFollowingIds(prev => new Set(prev).add(u.id));
                          usersApi.follow(u.id, currentUser.id).catch(() => {
                            setFollowingIds(prev => {
                              const newSet = new Set(prev);
                              newSet.delete(u.id);
                              return newSet;
                            });
                          });
                        }
                      };

                      const handleDismiss = () => {
                        setSuggestedUsers(prev => prev.filter(user => user.id !== u.id));
                      };

                      return (
                        <View key={u.id} style={styles.suggestedCard}>
                          <TouchableOpacity 
                            style={styles.closeBtn} 
                            onPress={handleDismiss}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          >
                            <X size={14} color={colors.textMuted} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId: u.id })}>
                            <View style={styles.suggestedAvatarContainer}>
                              <Image source={{ uri: u.avatar }} style={styles.suggestedAvatar} />
                              {u.isVerified && (
                                <View style={styles.verifiedBadge}>
                                  <CheckCircle size={14} color="#fff" fill={colors.primary} />
                                </View>
                              )}
                            </View>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId: u.id })}>
                            <Text style={styles.suggestedName} numberOfLines={1}>{u.displayName}</Text>
                          </TouchableOpacity>
                          <Text style={styles.suggestedHandle} numberOfLines={1}>@{u.username}</Text>
                          <Text style={styles.suggestedFollowers}>{formatFollowers(u.followersCount)} followers</Text>
                          <View style={styles.suggestionReasonContainer}>
                            {u.suggestionReason === 'mutual_friends' && <Users size={10} color={colors.textMuted} />}
                            <Text style={styles.suggestionReasonText} numberOfLines={1}>
                              {getSuggestionReasonText(u.suggestionReason, u.mutualFriends)}
                            </Text>
                          </View>
                          <TouchableOpacity 
                            style={[styles.followBtn, isFollowing && styles.followingBtn]}
                            onPress={handleFollow}
                          >
                            <Text style={[styles.followBtnText, isFollowing && styles.followingBtnText]}>
                              {isFollowing ? 'Following' : 'Follow'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}

                </ScrollView>
              </View>
            )}

          {/* Highlights */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.highlightsContainer}>
            {highlights.map((h) => (
              <TouchableOpacity key={h.id} style={styles.highlightItem}>
                <View style={styles.highlightCircle}>
                  <Text style={{ fontSize: 22 }}>{h.icon}</Text>
                </View>
                <Text style={styles.highlightName}>{h.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.highlightItem}>
              <View style={[styles.highlightCircle, styles.newHighlight]}>
                <Plus size={24} color={colors.textMuted} />
              </View>
              <Text style={styles.highlightName}>New</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Tabs */}
          <View style={styles.tabsRow}>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'posts' && styles.activeTabItem]}
              onPress={() => setActiveTab('posts')}
            >
              <Grid size={24} color={activeTab === 'posts' ? colors.text : colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'reels' && styles.activeTabItem]}
              onPress={() => setActiveTab('reels')}
            >
              <PlaySquare size={24} color={activeTab === 'reels' ? colors.text : colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'saved' && styles.activeTabItem]}
              onPress={() => setActiveTab('saved')}
            >
              <Bookmark size={24} color={activeTab === 'saved' ? colors.text : colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'liked' && styles.activeTabItem]}
              onPress={() => setActiveTab('liked')}
            >
              <Heart size={24} color={activeTab === 'liked' ? colors.text : colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabItem, activeTab === 'tagged' && styles.activeTabItem]}
              onPress={() => setActiveTab('tagged')}
            >
              <User size={24} color={activeTab === 'tagged' ? colors.text : colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Grid Content */}
          <View style={styles.gridContainer}>
            {displayPosts.map((post: Post) => (
              <View key={post.id}>
                {renderPost({ item: post })}
              </View>
            ))}
            {displayPosts.length === 0 && (
              <View style={styles.emptyState}>
                <Grid size={48} color={colors.textMuted} style={{ opacity: 0.5 }} />
                <Text style={styles.emptyText}>No posts yet</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      {/* Sidebar Modal */}
      <Modal
        visible={isSidebarVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsSidebarVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsSidebarVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sidebarContainer}>
                <View style={styles.sidebarHeader}>
                  <Text style={styles.sidebarTitle}>Settings</Text>
                  <TouchableOpacity onPress={() => setIsSidebarVisible(false)}>
                    <Plus size={24} color={colors.text} style={{ transform: [{ rotate: '45deg' }] }} />
                  </TouchableOpacity>
                </View>

                {/* Sidebar Items */}
                <TouchableOpacity
                  style={styles.sidebarItem}
                  onPress={() => {
                    setIsSidebarVisible(false);
                    (navigation as any).navigate('EditProfile', { user: currentUser });
                  }}
                >
                  <Edit2 size={20} color={colors.text} />
                  <Text style={styles.sidebarItemText}>Edit Profile</Text>
                </TouchableOpacity>

                <View style={[styles.sidebarItem, { justifyContent: 'space-between' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    {currentUser.isPrivate ? <Lock size={20} color={colors.text} /> : <Unlock size={20} color={colors.text} />}
                    <Text style={styles.sidebarItemText}>Private Account</Text>
                  </View>
                  <Switch
                    value={currentUser.isPrivate === 1}
                    onValueChange={() => privacyMutation.mutate(!currentUser.isPrivate)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                  />
                </View>

                  <TouchableOpacity
                    style={styles.sidebarItem}
                    onPress={() => {
                      setIsSidebarVisible(false);
                      navigation.navigate('Collections');
                    }}
                  >
                    <Bookmark size={20} color={colors.text} />
                    <Text style={styles.sidebarItemText}>Saved</Text>
                  </TouchableOpacity>


                <TouchableOpacity style={styles.sidebarItem}>
                  <Share2 size={20} color={colors.text} />
                  <Text style={styles.sidebarItemText}>QR Code</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.sidebarItem}
                  onPress={() => {
                    setIsSidebarVisible(false);
                    (navigation as any).navigate('SellerDashboard');
                  }}
                >
                  <BarChart2 size={20} color={colors.text} />
                  <Text style={styles.sidebarItemText}>Creator Center</Text>
                </TouchableOpacity>

                <View style={styles.sidebarDivider} />

                  <TouchableOpacity
                    style={[styles.sidebarItem, { marginTop: 'auto', marginBottom: 20 }]}
                    onPress={async () => {
                      setIsSidebarVisible(false);
                      await logout();
                      navigation.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                      });
                    }}
                  >
                  <LogOut size={20} color={colors.error || '#FF4B4B'} />
                  <Text style={[styles.sidebarItemText, { color: colors.error || '#FF4B4B' }]}>Log Out</Text>
                </TouchableOpacity>

              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  headerLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 2,
    alignItems: 'center',
  },
  headerRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  headerUsername: {
      fontSize: 16, 
      fontWeight: 'bold', 
      color: colors.text
  },
  iconButton: {
    padding: 2,
  },
  username: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  contentContainer: {
    paddingBottom: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginLeft: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  bioSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  displayName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  bio: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontWeight: '600',
    color: colors.text,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  suggestedSection: {
    marginTop: 10,
    marginBottom: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderLight || '#eee',
    paddingVertical: 12,
  },
  suggestedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  suggestedTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  suggestedList: {
    paddingLeft: 16,
  },
  suggestedCard: {
    width: 150,
    height: 220,
    borderWidth: 1,
    borderColor: colors.borderLight || '#eee',
    borderRadius: 12,
    marginRight: 10,
    padding: 12,
    alignItems: 'center',
    position: 'relative',
    backgroundColor: colors.card,
  },
  closeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    opacity: 0.6,
  },
  suggestedAvatarContainer: {
    position: 'relative',
    marginTop: 8,
  },
  suggestedAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 6,
    right: -2,
    backgroundColor: colors.card,
    borderRadius: 10,
  },
  suggestedName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
    textAlign: 'center',
  },
  suggestedHandle: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 2,
  },
  suggestedFollowers: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  suggestionReasonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 8,
  },
  suggestionReasonText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  followBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 6,
    borderRadius: 6,
    width: '100%',
    alignItems: 'center',
  },
  followingBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  followBtnText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  followingBtnText: {
    color: colors.text,
  },
  highlightsContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  highlightItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  highlightCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  newHighlight: {
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  highlightName: {
    fontSize: 11,
    color: colors.text,
  },
  tabsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  activeTabItem: {
    borderBottomWidth: 2,
    borderBottomColor: colors.text,
    marginBottom: -1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  postItem: {
    width: POST_SIZE,
    height: POST_SIZE,
    padding: 1,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  emptyState: {
    width: '100%',
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    flexDirection: 'row',
  },
  sidebarContainer: {
    width: '75%',
    backgroundColor: colors.card,
    height: '100%',
    padding: 20,
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  sidebarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },
  sidebarItemText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  }
});
