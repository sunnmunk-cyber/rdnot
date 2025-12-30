import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, notificationsApi } from '../services/api';
import { RootStackParamList } from '../types/navigation';

export default function NotificationSubPage() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'NotificationSubPage'>>();
  const { type, title } = route.params;
  const queryClient = useQueryClient();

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

  // Notifications Query (Assuming we fetch all and filter client side for better UX/speed given small dataset)
  // Ideally backend supports filtering by type
  const { data: notificationsData = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const response = await notificationsApi.getAll();
        return response.data; 
      } catch (e) {
        return [];
      } 
    },
    staleTime: 5000, 
  });

  const filteredNotifications = useMemo(() => {
    const safeData = Array.isArray(notificationsData) ? notificationsData : [];
    switch (type) {
        case 'likes':
            return safeData.filter((n: any) => n.type === 'like');
        case 'followers':
            return safeData.filter((n: any) => n.type === 'follow');
        case 'comments':
            return safeData.filter((n: any) => n.type === 'comment' || n.type === 'mention');
        default:
            return [];
    }
  }, [type, notificationsData]);

  const getIcon = (itemType: string) => {
    switch (itemType) {
      case 'like': return { name: 'heart', color: colors.like };
      case 'follow': return { name: 'person-add', color: colors.info };
      case 'comment': return { name: 'chatbubble', color: colors.success };
      case 'mention': return { name: 'at', color: colors.primary };
      default: return { name: 'notifications', color: colors.textMuted };
    }
  };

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

  const renderFollowRequests = () => {
    if (requests.length === 0) return null;
    return (
      <View style={styles.requestsSection}>
        <Text style={styles.sectionTitle}>Follow Requests</Text>
        {requests.map((req: any) => (
          <View key={req.id} style={styles.requestItem}>
            <Image source={{ uri: req.avatar || req.profileImageUrl || 'https://via.placeholder.com/50' }} style={styles.requestAvatar} />
            <View style={styles.requestInfo}>
              <Text style={styles.requestName}>{req.username}</Text>
              <Text style={styles.requestSubtext}>{req.displayName || 'Requested to follow you'}</Text>
            </View>
            <View style={styles.requestButtons}>
              <TouchableOpacity
                style={[styles.requestButton, styles.confirmButton]}
                onPress={() => acceptMutation.mutate(req.id)}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.requestButton, styles.deleteButton]}
                onPress={() => declineMutation.mutate(req.id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="notifications-off-outline" size={48} color={colors.textMuted} />
      <Text style={styles.emptyStateText}>No notifications yet</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 28 }} /> 
      </View>

      <FlatList
        data={filteredNotifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={type === 'followers' ? renderFollowRequests() : null}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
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
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  backButton: {
    paddingRight: 8,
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
