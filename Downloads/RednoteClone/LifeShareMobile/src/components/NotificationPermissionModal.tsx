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
import * as Notifications from 'expo-notifications';
import { colors } from '../theme/colors';

interface NotificationPermissionModalProps {
  visible: boolean;
  onClose: () => void;
  onPermissionGranted?: () => void;
}

export default function NotificationPermissionModal({
  visible,
  onClose,
  onPermissionGranted,
}: NotificationPermissionModalProps) {
  const requestPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') {
      onPermissionGranted?.();
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Ionicons name="notifications" size={60} color={colors.primary} />
          </View>

          <Text style={styles.title}>Stay Updated!</Text>
          
          <Text style={styles.description}>
            Enable notifications to get updates about:
          </Text>

          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Ionicons name="heart" size={20} color={colors.like} />
              <Text style={styles.benefitText}>Likes on your posts</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="chatbubble" size={20} color={colors.info} />
              <Text style={styles.benefitText}>New comments and replies</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="person-add" size={20} color={colors.success} />
              <Text style={styles.benefitText}>New followers</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="mail" size={20} color={colors.primary} />
              <Text style={styles.benefitText}>Direct messages</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="pricetag" size={20} color={colors.warning} />
              <Text style={styles.benefitText}>Special offers and deals</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.enableButton} onPress={requestPermission}>
            <Ionicons name="notifications-outline" size={20} color={colors.white} />
            <Text style={styles.enableButtonText}>Enable Notifications</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipButton} onPress={onClose}>
            <Text style={styles.skipButtonText}>Maybe Later</Text>
          </TouchableOpacity>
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
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  benefitsList: {
    width: '100%',
    marginBottom: 24,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 12,
  },
  enableButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    marginBottom: 12,
  },
  enableButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  skipButton: {
    paddingVertical: 12,
  },
  skipButtonText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
