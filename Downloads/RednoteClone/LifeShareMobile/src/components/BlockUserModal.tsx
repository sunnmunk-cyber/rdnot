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

interface BlockUserModalProps {
  visible: boolean;
  onClose: () => void;
  onBlock: () => void;
  user: {
    username: string;
    avatar: string;
  };
}

export default function BlockUserModal({ visible, onClose, onBlock, user }: BlockUserModalProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
            <Text style={styles.title}>Block @{user.username}?</Text>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoItem}>
              <Ionicons name="eye-off-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                They won't be able to see your posts, stories, or profile
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="chatbubble-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                They won't be able to message you or comment on your posts
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="notifications-off-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                They won't be notified that you blocked them
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="people-outline" size={24} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                If you're following each other, you'll both be unfollowed
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.blockButton} onPress={onBlock}>
              <Text style={styles.blockButtonText}>Block</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  infoSection: {
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 12,
    lineHeight: 20,
  },
  actions: {
    gap: 12,
  },
  blockButton: {
    backgroundColor: colors.error,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  blockButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
