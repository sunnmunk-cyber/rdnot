import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, notificationsApi } from '../services/api';

// Fallback mock data if backend returns empty
const DEFAULT_NOTIFICATIONS = [
  { id: '1', type: 'like', user: { name: 'Sarah', avatar: 'https://picsum.photos/50/50?random=1' }, content: 'liked your post', time: '2m', read: false },
];

type ViewMode = 'hub' | 'likes' | 'followers' | 'comments';

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<ViewMode>('hub');

  // Follow Requests Query
  const { data: requests = [] } = useQuery({
    queryKey: ['follow-requests'],
    queryFn: async () => {
      try {
        const res = await usersApi.getFollowRequests();
        return res.data;
      } catch (e) {
        return [];
      }
    }
  });

  const acceptMutation = useMutation({
    mutationFn: usersApi.acceptFollowRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follow-requests'] });
    }
  });

  const declineMutation = useMutation({
    mutationFn: usersApi.declineFollowRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follow-requests'] });
    }
  });

  // Notifications Query
  const { data: notificationsData = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const response = await notificationsApi.getAll();
        // If API returns empty, use fallback for development/demo (optional)
        // return response.data.length ? response.data : DEFAULT_NOTIFICATIONS; 
        return response.data; 
      } catch (e) {
        return [];
      } 
    },
    refetchInterval: 30000 
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return { name: 'heart', color: colors.like };
      case 'follow': return { name: 'person-add', color: colors.info };
      case 'comment': return { name: 'chatbubble', color: colors.success };
      case 'mention': return { name: 'at', color: colors.primary };
      default: return { name: 'notifications', color: colors.textMuted };
    }
  };

  // Filter notifications based on viewMode
  const filteredNotifications = useMemo(() => {
    const safeData = Array.isArray(notificationsData) ? notificationsData : [];
    
    switch (viewMode) {
        case 'likes':
            return safeData.filter((n: any) => n.type === 'like');
        case 'followers':
            return safeData.filter((n: any) => n.type === 'follow');
        case 'comments':
            return safeData.filter((n: any) => n.type === 'comment' || n.type === 'mention');
        default:
            return safeData.filter((n: any) => !['like', 'follow', 'comment', 'mention'].includes(n.type));
    }
  }, [viewMode, notificationsData]);

  // Counts for badges
  const counts = useMemo(() => {
    const safeData = Array.isArray(notificationsData) ? notificationsData : [];
    const likes = safeData.filter((n: any) => n.type === 'like' && !n.isRead).length;
    const follows = safeData.filter((n: any) => n.type === 'follow' && !n.isRead).length + requests.length;
    const comments = safeData.filter((n: any) => (n.type === 'comment' || n.type === 'mention') && !n.isRead).length;
    return { likes, follows, comments };
  }, [notificationsData, requests]);



  const handleNotificationPress = (item: any) => {
    if (item.type === 'follow') {
        const userId = item.actor?.id || item.actorId;
        if (userId) (navigation as any).navigate('UserProfile', { userId });
    } else if (['like', 'comment', 'mention'].includes(item.type)) {
        const postId = item.postId || item.entityId || item.contentId || item.data?.postId;
        if (postId) (navigation as any).navigate('PostDetail', { postId });
    }
  };

  const renderNotification = ({ item }: { item: any }) => {
    const icon = getIcon(item.type);
    const actorName = item.actor?.displayName || item.actor?.username || 'Someone';
    const actorAvatar = item.actor?.avatar || item.actor?.profileImageUrl || 'https://via.placeholder.com/50';

    return (
      <TouchableOpacity 
        style={[styles.notificationItem, !item.isRead && styles.unread]}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.avatarContainer}>
          <Image source={{ uri: actorAvatar }} style={styles.avatar} />
          <View style={[styles.iconBadge, { backgroundColor: icon.color }]}>
            <Ionicons name={icon.name as any} size={10} color={colors.white} />
          </View>
        </View>
        <View style={styles.content}>
          <Text style={styles.text} numberOfLines={2}>
            <Text style={styles.userName}>{actorName}</Text> {item.message}
          </Text>
          <Text style={styles.time}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        
        {item.type === 'follow' ? (
             <TouchableOpacity style={styles.followBtnSmall}>
                 <Text style={styles.followBtnTextSmall}>Follow</Text>
             </TouchableOpacity>
        ) : (item.type === 'like' || item.type === 'comment' || item.type === 'mention') ? (
             <Image source={{ uri: item.postImage || `https://picsum.photos/50/50?random=${item.id}` }} style={styles.postPreview} />
        ) : (
             !item.isRead && <View style={styles.unreadDot} />
        )}
      </TouchableOpacity>
    );
  };

  // HUB VIEW
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.hubContent}>
        {/* Category Cards */}
        <View style={styles.categoryGrid}>
            <TouchableOpacity 
                style={styles.categoryCard} 
                onPress={() => (navigation as any).navigate('NotificationSubPage', { type: 'likes', title: 'Likes & Saves' })}
                activeOpacity={0.9}
            >
                <View style={[styles.categoryIcon, { backgroundColor: '#FF4D4D' }]}>
                    <Ionicons name="heart" size={24} color="white" />
                </View>
                <Text style={styles.categoryLabel}>Likes & Saves</Text>
                {counts.likes > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{counts.likes}</Text></View>}
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} style={styles.chevron} />
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.categoryCard} 
                onPress={() => (navigation as any).navigate('NotificationSubPage', { type: 'followers', title: 'New Followers' })}
                activeOpacity={0.9}
            >
                <View style={[styles.categoryIcon, { backgroundColor: '#2196F3' }]}>
                    <Ionicons name="person" size={24} color="white" />
                </View>
                <Text style={styles.categoryLabel}>New Followers</Text>
                {counts.follows > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{counts.follows}</Text></View>}
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} style={styles.chevron} />
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.categoryCard} 
                onPress={() => (navigation as any).navigate('NotificationSubPage', { type: 'comments', title: 'Comments & Tags' })}
                activeOpacity={0.9}
            >
                <View style={[styles.categoryIcon, { backgroundColor: '#00C853' }]}>
                    <Ionicons name="chatbubble-ellipses" size={24} color="white" />
                </View>
                <Text style={styles.categoryLabel}>Comments & Tags</Text>
                {counts.comments > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{counts.comments}</Text></View>}
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} style={styles.chevron} />
            </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>System Notifications</Text>
        </View>
        
        {/* Other / System notifications */}
        <View>
            {filteredNotifications.length > 0 ? (
                filteredNotifications.map((item: any) => (
                    <View key={item.id}>
                        {renderNotification({ item })}
                    </View>
                ))
            ) : (
                <View style={styles.hubEmpty}>
                    <Text style={styles.hubEmptyText}>No pending system notifications</Text>
                </View>
            )}
        </View>

      </ScrollView>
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
  subPageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  backButton: {
    paddingRight: 8,
  },
  hubContent: {
    flex: 1,
  },
  categoryGrid: {
    padding: 16,
    gap: 12,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  chevron: {
    marginLeft: 8,
  },
  badge: {
    backgroundColor: colors.error,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  hubEmpty: {
    padding: 32,
    alignItems: 'center',
  },
  hubEmptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  listContent: {
    paddingTop: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  unread: {
    backgroundColor: colors.primary + '08',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  iconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  userName: {
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  requestsSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    backgroundColor: colors.surface,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  requestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestName: {
    fontWeight: '600',
    color: colors.text,
    fontSize: 14,
  },
  requestSubtext: {
    color: colors.textMuted,
    fontSize: 12,
  },
  requestButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  requestButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  confirmButton: {
    backgroundColor: colors.primary,
  },
  confirmText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
  },
  deleteButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  deleteText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  followBtnSmall: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  followBtnTextSmall: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600'
  },
  postPreview: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: colors.surface
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textMuted,
  }
});
