import React, { useState } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

// notifications mock data pending backend implementation
// (Kept for reference or fallback if needed)
const notifications = [
  { id: '1', type: 'like', user: { name: 'Sarah', avatar: 'https://picsum.photos/50/50?random=1' }, content: 'liked your post', time: '2m', read: false },
];

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, notificationsApi } from '../services/api';
import { User } from '../types';

export default function NotificationsScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();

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

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return { name: 'heart', color: colors.like };
      case 'follow': return { name: 'person-add', color: colors.info };
      case 'comment': return { name: 'chatbubble', color: colors.success };
      case 'mention': return { name: 'at', color: colors.primary };
      default: return { name: 'notifications', color: colors.textMuted };
    }
  };

  const [selectedCategory, setSelectedCategory] = useState('All');
  const categoriesFilter = ['All', 'Likes', 'Comments', 'Mentions', 'Follows'];

  // Notifications query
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
    // Poll every 30 seconds
    refetchInterval: 30000 
  });

  const getFilteredNotifications = () => {
    // Map backend types to frontend expectations if necessary, 
    // or assume we use the backend types directly. 
    // Current backend types: type: 'like' | 'comment' | 'follow'
    // Frontend mock had 'mention' as well.
    // We should map backend data to display format.
    
    // Safety check just in case
    const safeData = Array.isArray(notificationsData) ? notificationsData : [];

    if (selectedCategory === 'All') return safeData;
    
    const typeMap: Record<string, string> = { 
        'Likes': 'like', 
        'Comments': 'comment', 
        'Mentions': 'mention', 
        'Follows': 'follow' 
    };
    
    return safeData.filter((n: any) => n.type === typeMap[selectedCategory]);
  };

  const renderNotification = ({ item }: { item: any }) => {
    const icon = getIcon(item.type);
    
    // Determine user data structure from backend response
    // Backend: notification { actor: { username, avatar... } }
    const actorName = item.actor?.displayName || item.actor?.username || 'Someone';
    const actorAvatar = item.actor?.avatar || item.actor?.profileImageUrl || 'https://via.placeholder.com/50';

    return (
      <TouchableOpacity style={[styles.notificationItem, !item.isRead && styles.unread]}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: actorAvatar }} style={styles.avatar} />
          <View style={[styles.iconBadge, { backgroundColor: icon.color }]}>
            <Ionicons name={icon.name as any} size={10} color={colors.white} />
          </View>
        </View>
        <View style={styles.content}>
          <Text style={styles.text}>
            <Text style={styles.userName}>{actorName}</Text> {item.message}
          </Text>
          <Text style={styles.time}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        
        {item.type === 'follow' ? (
             <TouchableOpacity style={styles.followBtnSmall}>
                 <Text style={styles.followBtnTextSmall}>Follow</Text>
             </TouchableOpacity>
        ) : (item.type === 'like' || item.type === 'comment' || item.type === 'mention') ? (
             // Ideally fetching post thumbnail here if available in notification payload
             <Image source={{ uri: `https://picsum.photos/50/50?random=${item.id}` }} style={styles.postPreview} />
        ) : (
             !item.isRead && <View style={styles.unreadDot} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity>
          <Ionicons name="filter" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.categoriesContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categoriesFilter}
            keyExtractor={item => item}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
                <TouchableOpacity 
                    style={[styles.categoryPill, selectedCategory === item && styles.activeCategoryPill]}
                    onPress={() => setSelectedCategory(item)}
                >
                    <Text style={[styles.categoryText, selectedCategory === item && styles.activeCategoryText]}>{item}</Text>
                </TouchableOpacity>
            )}
          />
      </View>

      <FlatList
        data={getFilteredNotifications()}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            {requests.length > 0 && selectedCategory === 'All' && (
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
            )}
          </>
        }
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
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
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  content: {
    flex: 1,
    marginLeft: 12,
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
  categoriesContainer: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    backgroundColor: colors.background
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    backgroundColor: colors.card
  },
  activeCategoryPill: {
    backgroundColor: colors.text,
    borderColor: colors.text
  },
  categoryText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500'
  },
  activeCategoryText: {
    color: colors.inverseText,
    fontWeight: '600'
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
    borderRadius: 6
  }
});
