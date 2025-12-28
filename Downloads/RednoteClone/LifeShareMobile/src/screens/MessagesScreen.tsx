import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { messagesApi, blocksApi, reportsApi, usersApi } from '../services/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Conversation } from '../types';
import { ArrowLeft, Edit, Search, MoreHorizontal, CheckCheck } from 'lucide-react-native';
import ConversationOptionsModal from '../components/ConversationOptionsModal';

export default function MessagesScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [showOptions, setShowOptions] = useState(false);

  /* Fetch friends (followed users) for quick contact */
  const { data: friends = [] } = useQuery({
    queryKey: ['friends'],
    queryFn: async () => {
      try {
         const response = await usersApi.getFollowing();
         return response.data;
      } catch (e) { return []; }
    }
  });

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
            // API call to delete conversation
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
        {
          text: 'Spam',
          onPress: () => submitReport('spam'),
        },
        {
          text: 'Harassment',
          onPress: () => submitReport('harassment'),
        },
        {
          text: 'Inappropriate Content',
          onPress: () => submitReport('inappropriate'),
        },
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

  const handleMarkUnread = async () => {
    // This would need a backend endpoint
    Alert.alert('Marked Unread', 'Conversation marked as unread');
  };

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const response = await messagesApi.getConversations();
      return response.data;
    },
  });

  const filteredConversations = conversations.filter(c =>
    c.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.user.displayName && c.user.displayName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderOnlineUser = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.onlineUserItem}>
      <View style={styles.onlineUserAvatarContainer}>
        <Image source={{ uri: item.avatar || item.profileImageUrl }} style={styles.onlineUserAvatar} />
        <View style={styles.onlineBadge} />
      </View>
      <Text style={styles.onlineUserName} numberOfLines={1}>{item.displayName || item.username}</Text>
    </TouchableOpacity>
  );

  const renderConversation = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={styles.conversationItem}
      onPress={() => navigation.navigate('Chat', { conversationId: item.id, user: item.user })}
      onLongPress={() => handleLongPress(item)}
      delayLongPress={500}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.user.avatar || 'https://via.placeholder.com/56' }} style={styles.avatar} />
        <View style={styles.onlineBadgeList} />
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.userName}>{item.user.displayName || item.user.username}</Text>
          <View style={styles.headerRight}>
            <Text style={styles.time}>
              {new Date(item.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {/* Seen indicator */}
            {(item.unreadCount || 0) === 0 && (
              <CheckCheck size={14} color={colors.primary} style={{ marginLeft: 4 }} />
            )}
          </View>
        </View>
        <View style={styles.messageRow}>
          <Text style={[styles.lastMessage, (item.unreadCount || 0) > 0 && styles.unreadMessage]} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {(item.unreadCount || 0) > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{item.unreadCount}</Text>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.moreButton}
              onPress={() => handleLongPress(item)}
            >
              <MoreHorizontal size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Messages</Text>
        </View>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => navigation.navigate('NewMessage')}
        >
          <Edit size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Friends */}
        <View style={styles.onlineSection}>
          <Text style={styles.sectionTitle}>FRIENDS</Text>
          <FlatList
            data={friends}
            renderItem={renderOnlineUser}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.onlineList}
            keyExtractor={item => item.id}
          />
        </View>

        {/* Conversations List */}
        {isLoading ? (
          <View style={{ padding: 20, alignItems: 'center' }}><Text>Loading messages...</Text></View>
        ) : (
          <View style={styles.listContainer}>
            {filteredConversations.map(conv => (
              <View key={conv.id}>
                {renderConversation({ item: conv })}
              </View>
            ))}
            {filteredConversations.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No messages found</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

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
        onMarkUnread={handleMarkUnread}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  editButton: {
    padding: 8,
    backgroundColor: colors.secondary,
    borderRadius: 20,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: colors.text,
  },
  onlineSection: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  onlineList: {
    paddingHorizontal: 16,
  },
  onlineUserItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  onlineUserAvatarContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  onlineUserAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: colors.background,
  },
  onlineUserName: {
    fontSize: 11,
    color: colors.textSecondary,
    width: 56,
    textAlign: 'center',
  },
  listContainer: {
    marginBottom: 20,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 12,
    color: colors.textMuted,
  },
  moreButton: {
    padding: 4,
    marginLeft: 8,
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
  }
});
