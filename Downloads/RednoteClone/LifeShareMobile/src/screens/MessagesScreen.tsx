import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { messagesApi, blocksApi, reportsApi, usersApi, notificationsApi } from '../services/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Conversation } from '../types';
import { 
  Search, 
  Plus, 
  Scan, 
  Heart, 
  UserPlus, 
  MessageCircle, 
  Tag, 
  MoreHorizontal, 
  CheckCheck,
  Users,
  User
} from 'lucide-react-native';
import ConversationOptionsModal from '../components/ConversationOptionsModal';

export default function MessagesScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const handleLongPress = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowOptions(true);
  };

  const handleMute = async () => {
    Alert.alert('Muted', 'Notifications muted for this conversation');
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Conversation',
      'Are you sure you want to delete this conversation? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            Alert.alert('Deleted', 'Conversation deleted');
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
          },
        },
      ]
    );
  };

  const handleBlock = async () => {
    if (!selectedConversation) return;
    Alert.alert(
      'Block User',
      `Are you sure you want to block ${selectedConversation.user.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await blocksApi.block(selectedConversation.user.id);
              Alert.alert('Blocked', 'User has been blocked');
              queryClient.invalidateQueries({ queryKey: ['conversations'] });
            } catch (error) {
              Alert.alert('Error', 'Failed to block user');
            }
          },
        },
      ]
    );
  };

  const handleReport = async () => {
    if (!selectedConversation) return;
    Alert.alert(
      'Report Conversation',
      'Why are you reporting this conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Spam', onPress: () => submitReport('spam') },
        { text: 'Harassment', onPress: () => submitReport('harassment') },
        { text: 'Inappropriate Content', onPress: () => submitReport('inappropriate') },
      ]
    );
  };

  const submitReport = async (reason: string) => {
    if (!selectedConversation) return;
    try {
      await reportsApi.create({
        contentType: 'conversation',
        contentId: selectedConversation.id,
        reportedUserId: selectedConversation.user.id,
        reason,
      });
      Alert.alert('Reported', 'Thank you for your report. We will review it shortly.');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report');
    }
  };

  const handleMarkRead = async () => {
    if (!selectedConversation) return;
    try {
      await messagesApi.markAsRead(selectedConversation.id);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const response = await messagesApi.getConversations();
      return response.data;
    },
  });

  // Fetch notification counts
  const { data: requests = [] } = useQuery({
      queryKey: ['follow-requests'],
      queryFn: async () => {
          try {
              const res = await usersApi.getFollowRequests();
              return res.data;
          } catch(e) { return []; }
      }
  });

  const { data: notificationsData = [] } = useQuery({
      queryKey: ['notifications'],
      queryFn: async () => {
          try {
              const res = await notificationsApi.getAll();
              return res.data;
          } catch(e) { return []; }
      },
      refetchInterval: 30000
  });

  const counts = React.useMemo(() => {
    const safeData = Array.isArray(notificationsData) ? notificationsData : [];
    const likes = safeData.filter((n: any) => n.type === 'like' && !n.isRead).length;
    const follows = safeData.filter((n: any) => n.type === 'follow' && !n.isRead).length + requests.length;
    const comments = safeData.filter((n: any) => (n.type === 'comment' || n.type === 'mention') && !n.isRead).length;
    return { likes, follows, comments };
  }, [notificationsData, requests]);

  const notificationActions = [
    { 
        icon: <Heart size={24} color="#FF4D4D" fill="#FF4D4D" />, 
        label: 'Likes & Saves', 
        count: counts.likes, 
        onPress: () => navigation.navigate('NotificationSubPage', { type: 'likes', title: 'Likes & Saves' })
    },
    { 
        icon: <Users size={24} color="#2196F3" fill="#2196F3" />, 
        label: 'New Followers', 
        count: counts.follows, 
        onPress: () => navigation.navigate('NotificationSubPage', { type: 'followers', title: 'New Followers' }) 
    },
    { 
        icon: <MessageCircle size={24} color="#00C853" fill="#00C853" />, 
        label: 'Comments & Tags', 
        count: counts.comments, 
        onPress: () => navigation.navigate('NotificationSubPage', { type: 'comments', title: 'Comments & Tags' })
    },
  ];

  const renderConversation = ({ item }: { item: Conversation }) => {
    if (!item?.user) return null;
    return (
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={() => navigation.navigate('Chat', { conversationId: item.id, user: item.user })}
        onLongPress={() => handleLongPress(item)}
        delayLongPress={500}
      >
        <View style={styles.avatarContainer}>
          <Image source={{ uri: item.user.avatar || 'https://via.placeholder.com/56' }} style={styles.avatar} />
          {item.user.isOnline && <View style={styles.onlineBadgeList} />}
        </View>

        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <Text style={styles.userName}>{item.user.displayName || item.user.username}</Text>
            <View style={styles.headerRight}>
              <Text style={styles.time}>
                {new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
          <View style={styles.messageRow}>
            <Text style={[styles.lastMessage, (item.unreadCount || 0) > 0 && styles.unreadMessage]} numberOfLines={1}>
              {typeof item.lastMessage === 'string' ? item.lastMessage : item.lastMessage?.content || ''}
            </Text>
            {(item.unreadCount || 0) > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.navigate('Scan')} style={styles.iconButton}>
            <Scan size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Messages</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('MessagesSearch')} 
            style={styles.iconButton}
          >
            <Search size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setShowPlusMenu(true)} 
            style={styles.iconButton}
          >
            <Plus size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Notification Action Bar */}
        <View style={styles.actionHeader}>
          {notificationActions.map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionItem}
              onPress={action.onPress}
            >
              <View style={styles.actionIconContainer}>
                {action.icon}
                {action.count > 0 && (
                  <View style={styles.actionBadge}>
                    <Text style={styles.actionBadgeText}>{action.count}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Conversations List */}
        {isLoading ? (
          <View style={{ padding: 20, alignItems: 'center' }}><Text>Loading messages...</Text></View>
        ) : (
          <View style={styles.listContainer}>
            {conversations.map(conv => (
              <View key={conv.id}>
                {renderConversation({ item: conv })}
              </View>
            ))}
            {conversations.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No messages yet</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Plus Menu Modal */}
      <Modal
        visible={showPlusMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPlusMenu(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowPlusMenu(false)}
        >
          <View style={styles.plusMenu}>
            <TouchableOpacity 
              style={styles.plusMenuItem}
              onPress={() => {
                setShowPlusMenu(false);
                navigation.navigate('CreateCommunity');
              }}
            >
              <Users size={20} color={colors.text} style={styles.menuIcon} />
              <Text style={styles.menuText}>Create Community</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.plusMenuItem}
              onPress={() => {
                setShowPlusMenu(false);
                navigation.navigate('Communities');
              }}
            >
              <Users size={20} color={colors.text} style={styles.menuIcon} />
              <Text style={styles.menuText}>Community Groups</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.plusMenuItem}
              onPress={() => {
                setShowPlusMenu(false);
                navigation.navigate('AddFriends');
              }}
            >
              <UserPlus size={20} color={colors.text} style={styles.menuIcon} />
              <Text style={styles.menuText}>Add Friends</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Conversation Options Modal */}
      <ConversationOptionsModal
        visible={showOptions}
        conversation={selectedConversation}
        onClose={() => setShowOptions(false)}
        onMute={handleMute}
        onDelete={handleDelete}
        onBlock={handleBlock}
        onReport={handleReport}
        onMarkRead={handleMarkRead}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 8,
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  actionItem: {
    alignItems: 'center',
    width: '33%',
  },
  actionIconContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  actionBadge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: colors.card,
  },
  actionBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  actionLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderLight,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  onlineBadgeList: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: colors.card,
  },
  conversationContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  time: {
    fontSize: 12,
    color: colors.textMuted,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastMessage: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
  },
  unreadMessage: {
    fontWeight: '600',
    color: colors.text,
  },
  unreadBadge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  plusMenu: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 8,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  plusMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  menuIcon: {
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
});
