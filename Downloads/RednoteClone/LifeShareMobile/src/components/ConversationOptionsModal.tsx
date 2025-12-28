import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { Conversation } from '../types';

interface ConversationOptionsModalProps {
  visible: boolean;
  conversation: Conversation | null;
  onClose: () => void;
  onMute: () => void;
  onDelete: () => void;
  onBlock: () => void;
  onReport: () => void;
  onMarkRead: () => void;
  onMarkUnread: () => void;
}

interface OptionItem {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  color?: string;
}

export default function ConversationOptionsModal({
  visible,
  conversation,
  onClose,
  onMute,
  onDelete,
  onBlock,
  onReport,
  onMarkRead,
  onMarkUnread,
}: ConversationOptionsModalProps) {
  if (!conversation) return null;

  const options: OptionItem[] = [
    {
      icon: 'checkmark-done-outline',
      label: (conversation.unreadCount || 0) > 0 ? 'Mark as Read' : 'Mark as Unread',
      onPress: (conversation.unreadCount || 0) > 0 ? onMarkRead : onMarkUnread,
    },
    {
      icon: 'notifications-off-outline',
      label: 'Mute Notifications',
      onPress: onMute,
    },
    {
      icon: 'trash-outline',
      label: 'Delete Conversation',
      onPress: onDelete,
      destructive: true,
    },
    {
      icon: 'ban-outline',
      label: 'Block User',
      onPress: onBlock,
      destructive: true,
    },
    {
      icon: 'flag-outline',
      label: 'Report',
      onPress: onReport,
      destructive: true,
    },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <View style={styles.container}>
          {/* User Info Header */}
          <View style={styles.header}>
            <Image 
              source={{ uri: conversation.user.avatar || 'https://via.placeholder.com/60' }} 
              style={styles.avatar} 
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {conversation.user.displayName || conversation.user.username}
              </Text>
              <Text style={styles.userHandle}>@{conversation.user.username}</Text>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Options */}
          {options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.optionItem}
              onPress={() => {
                option.onPress();
                onClose();
              }}
            >
              <Ionicons 
                name={option.icon as any} 
                size={22} 
                color={option.destructive ? colors.error : colors.text} 
              />
              <Text style={[
                styles.optionLabel,
                option.destructive && styles.destructiveLabel
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Cancel Button */}
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  userHandle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  optionLabel: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 16,
  },
  destructiveLabel: {
    color: colors.error,
  },
  cancelButton: {
    marginTop: 8,
    marginHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
});
