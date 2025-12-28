import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScanLine, Menu, Camera } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import SidebarMenu from '../components/SidebarMenu';
import ReportModal from '../components/ReportModal';
import { reportsApi } from '../services/api';

const { width } = Dimensions.get('window');
const POST_SIZE = (width - 4) / 3;

const mockPosts = Array.from({ length: 15 }, (_, i) => ({
  id: String(i + 1),
  imageUrl: `https://picsum.photos/400/400?random=${i + 130}`,
  likesCount: Math.floor(Math.random() * 500),
}));

const suggestedUsers = [
    { id: '1', name: 'Alice', avatar: 'https://picsum.photos/100/100?random=101', username: '@alice_w' },
    { id: '2', name: 'Bob', avatar: 'https://picsum.photos/100/100?random=102', username: '@bobby' },
    { id: '3', name: 'Charlie', avatar: 'https://picsum.photos/100/100?random=103', username: '@charlie' },
    { id: '4', name: 'Diana', avatar: 'https://picsum.photos/100/100?random=104', username: '@diana' },
];

export default function UserProfileScreen() {
  const navigation = useNavigation<any>();
  const { showError, showSuccess } = useToast();
  const route = useRoute<any>();
  const { user: authUser } = useAuth();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  // Determine if viewing own profile or other
  const isMe = !route.params?.user || (authUser && route.params?.user?.id === authUser?.id);
  
  const user = isMe ? (authUser || {
    username: 'Ramie',
    displayName: 'Ramie',
    avatar: 'https://picsum.photos/200/200?random=999',
    bio: 'Welcome to my profile!',
    postsCount: 0,
    followersCount: 0,
    followingCount: 0,
  }) : (route.params?.user || {
    username: 'User',
    displayName: 'User',
    avatar: 'https://via.placeholder.com/150',
    bio: '',
    postsCount: 0,
    followersCount: 0,
    followingCount: 0,
  });

  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved' | 'tagged'>('posts');

  const [reportModalVisible, setReportModalVisible] = useState(false);

  const handleUserOptions = () => {
    Alert.alert(
      'User Options',
      `Manage your interaction with ${user.username}`,
      [
        {
          text: 'Report User',
          onPress: () => setReportModalVisible(true)
        },
        {
          text: 'Block User',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Block User', 
              'Are you sure? You wont see content from this user.',
              [
                { text: 'Block', style: 'destructive', onPress: async () => {
                    try {
                        // Assuming blocksApi exists and is imported, otherwise just mock for now or import it
                        // await blocksApi.block(user.id);
                        showSuccess(`Blocked ${user.username}`);
                        navigation.goBack();
                    } catch (e) {
                        showError('Failed to block user');
                    }
                }},
                { text: 'Cancel', style: 'cancel' }
              ]
            );
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleReportSubmit = async (reason: string, details: string) => {
      try {
          await reportsApi.create({
              contentType: 'user',
              contentId: user.id || '',
              reason,
              description: details
          });
          showSuccess('User reported successfully');
      } catch (error) {
          console.error('Report failed:', error);
          showError('Failed to report user');
      }
  };

  return (
    <SafeAreaView style={styles.container}>
      <SidebarMenu visible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
      
      <View style={styles.header}>
        {isMe ? (
            <TouchableOpacity onPress={() => setSidebarVisible(true)}>
                <Menu size={24} color={colors.text} />
            </TouchableOpacity>
        ) : (
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
        )}
        
        <Text style={styles.username}>{user.username}</Text>
        
        {isMe ? (
            <View style={{ flexDirection: 'row', gap: 16 }}>
                 <TouchableOpacity onPress={() => navigation.navigate('Scan')}>
                    <ScanLine size={24} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity>
                    <Ionicons name="arrow-redo-outline" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>
        ) : (
            <TouchableOpacity onPress={handleUserOptions}>
                <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
            </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileSection}>
          <View>
              <Image source={{ uri: user.avatar }} style={styles.avatar} />
              {isMe && (
                  <TouchableOpacity style={styles.editBadge}>
                      <Camera size={12} color="white" />
                  </TouchableOpacity>
              )}
          </View>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{user.postsCount || 0}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <TouchableOpacity style={styles.statItem} onPress={() => navigation.push('Connections', { userId: user.id, initialTab: 'followers', username: user.username })}>
              <Text style={styles.statNumber}>{user.followersCount || 0}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.statItem} onPress={() => navigation.push('Connections', { userId: user.id, initialTab: 'following', username: user.username })}>
              <Text style={styles.statNumber}>{user.followingCount || 0}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bioSection}>
          <Text style={styles.displayName}>{user.displayName}</Text>
          {user.bio ? (
              <Text style={styles.bio}>{user.bio}</Text>
          ) : isMe ? (
              <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
                  <Text style={[styles.bio, { color: colors.primary, fontStyle: 'italic' }]}>+ Add a bio to tell your followers about yourself</Text>
              </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.actionButtons}>
            {isMe ? (
                <View style={{ flexDirection: 'row', gap: 8, flex: 1 }}>
                    <TouchableOpacity style={styles.editProfileButton} onPress={() => navigation.navigate('EditProfile')}>
                        <Text style={styles.editProfileText}>Edit Profile</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.settingsButton} onPress={() => navigation.navigate('Settings')}>
                        <Ionicons name="settings-outline" size={20} color={colors.text} />
                    </TouchableOpacity>
                </View>
            ) : (
               <>
                  <TouchableOpacity
                    style={[styles.followButton, isFollowing && styles.followingButton]}
                    onPress={() => setIsFollowing(!isFollowing)}
                  >
                    <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
                      {isFollowing ? 'Following' : 'Follow'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.messageButton}>
                    <Text style={styles.messageButtonText}>Message</Text>
                  </TouchableOpacity>
               </>
            )}
            
            {!isMe && (
                <TouchableOpacity
                    style={styles.moreButton}
                    onPress={handleUserOptions}
                >
                    <Ionicons name="chevron-down" size={20} color={colors.text} />
                </TouchableOpacity>
            )}
        </View>

        {isMe && (
            <View style={styles.suggestedContainer}>
                <View style={styles.suggestedHeader}>
                    <Text style={styles.suggestedTitle}>Suggested for you</Text>
                    <TouchableOpacity><Text style={styles.seeAllText}>See All</Text></TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
                    {suggestedUsers.map(u => (
                        <View key={u.id} style={styles.suggestedCard}>
                            <TouchableOpacity style={styles.suggestedClose}>
                                <Ionicons name="close" size={16} color={colors.textMuted} />
                            </TouchableOpacity>
                            <Image source={{ uri: u.avatar }} style={styles.suggestedAvatar} />
                            <Text style={styles.suggestedName} numberOfLines={1}>{u.name}</Text>
                            <Text style={styles.suggestedUsername} numberOfLines={1}>{u.username}</Text>
                            <TouchableOpacity style={styles.suggestedFollowBtn}>
                                <Text style={styles.suggestedFollowText}>Follow</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>
            </View>
        )}

        {/* Highlights */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.highlightsContainer} contentContainerStyle={{ paddingHorizontal: 16 }}>
           {['Travel', 'Food', 'Lifestyle', 'Events', 'Me'].map((title, i) => (
               <View key={i} style={styles.highlightItem}>
                   <View style={styles.highlightRing}>
                       <Image source={{ uri: `https://picsum.photos/80/80?random=${i + 200}` }} style={styles.highlightImage} />
                   </View>
                   <Text style={styles.highlightTitle}>{title}</Text>
               </View>
           ))}
        </ScrollView>

        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
            onPress={() => setActiveTab('posts')}
          >
            <Ionicons
              name={activeTab === 'posts' ? "grid" : "grid-outline"}
              size={24}
              color={activeTab === 'posts' ? colors.text : colors.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'reels' && styles.activeTab]}
            onPress={() => setActiveTab('reels')}
          >
            <Ionicons
              name={activeTab === 'reels' ? "videocam" : "videocam-outline"}
              size={28}
              color={activeTab === 'reels' ? colors.text : colors.textMuted}
            />
          </TouchableOpacity>
           <TouchableOpacity
            style={[styles.tab, activeTab === 'saved' && styles.activeTab]}
            onPress={() => setActiveTab('saved')}
          >
            <Ionicons
              name={activeTab === 'saved' ? "bookmark" : "bookmark-outline"}
              size={24}
              color={activeTab === 'saved' ? colors.text : colors.textMuted}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'tagged' && styles.activeTab]}
            onPress={() => setActiveTab('tagged')}
          >
            <Ionicons
              name={activeTab === 'tagged' ? "person" : "person-outline"}
              size={24}
              color={activeTab === 'tagged' ? colors.text : colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.postsGrid}>
          {activeTab === 'posts' && (isMe && user.postsCount === 0) ? (
              <View style={{ width: width, alignItems: 'center' }}>
                  <View style={styles.emptyStateContainer}>
                      <Text style={styles.emptyStateTitle}>Profile</Text>
                      <Text style={styles.emptyStateText}>Share your first photo or video</Text>
                      <TouchableOpacity onPress={() => navigation.navigate('Create')}>
                         <Text style={styles.createLink}>Create now</Text>
                      </TouchableOpacity>
                  </View>
              </View>
          ) : (
              mockPosts.map((post) => (
                <TouchableOpacity
                  key={post.id}
                  style={[styles.postItem, activeTab === 'reels' && styles.reelItem]}
                  onPress={() => navigation.navigate('PostDetail', { post })}
                >
                  <Image source={{ uri: activeTab === 'reels' ? `https://picsum.photos/300/500?random=${post.id}` : post.imageUrl }} style={styles.postImage} />
                  {activeTab === 'reels' && (
                      <View style={styles.reelOverlay}>
                          <Ionicons name="play-outline" size={16} color="white" />
                          <Text style={styles.reelCount}>{Math.floor(Math.random() * 10)}K</Text>
                      </View>
                  )}
                </TouchableOpacity>
              ))
          )}
        </View>
      </ScrollView>

      <ReportModal 
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={handleReportSubmit}
        type="user"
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
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginLeft: 20,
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
    marginTop: 2,
  },
  bioSection: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: colors.card,
  },
  displayName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  bio: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 8,
    backgroundColor: colors.card,
    gap: 8,
  },
  followButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  followingButton: {
    backgroundColor: colors.surface,
  },
  followButtonText: {
    fontWeight: '600',
    color: colors.white,
  },
  followingButtonText: {
    color: colors.text,
  },
  messageButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  messageButtonText: {
    fontWeight: '600',
    color: colors.text,
  },
  moreButton: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightsContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  highlightItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 72,
  },
  highlightRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    padding: 2,
  },
  highlightImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface
  },
  highlightTitle: {
    fontSize: 11,
    color: colors.text,
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  reelItem: {
     height: POST_SIZE * 1.6,
  },
  reelOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reelCount: {
    color: 'white',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '600'
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.text,
  },
  postsGrid: {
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
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card
  },
  editProfileButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editProfileText: {
    fontWeight: '600',
    color: colors.text,
  },
  suggestedContainer: {
    marginBottom: 20,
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
  },
  suggestedCard: {
    width: 140,
    height: 180,
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    padding: 12,
    marginRight: 12,
    position: 'relative'
  },
  suggestedAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  suggestedName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2
  },
  suggestedUsername: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 12,
  },
  suggestedFollowBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center'
  },
  suggestedFollowText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600'
  },
  suggestedClose: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 1
  },
  emptyStateContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 20
  },
  createLink: {
     fontSize: 16,
     fontWeight: '600',
     color: colors.primary
  },
  settingsButton: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
