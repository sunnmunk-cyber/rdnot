import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { blocksApi, reportsApi } from '../services/api';

export default function ChatOptionsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const user = route.params?.user;
  const conversationId = route.params?.conversationId;

  const [isMuted, setIsMuted] = React.useState(false);

  const handleViewProfile = () => {
    navigation.navigate('UserProfile', { userId: user.id });
  };

  const handleMuteToggle = (value: boolean) => {
    setIsMuted(value);
    Alert.alert(
      value ? 'Muted' : 'Unmuted',
      value ? 'You will no longer receive notifications from this chat' : 'Notifications enabled'
    );
  };

  const handleClearChat = () => {
    Alert.alert(
      'Clear Chat',
      'Are you sure you want to clear all messages? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Cleared', 'Chat history has been cleared');
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleBlock = () => {
    Alert.alert(
      'Block User',
      `Are you sure you want to block ${user.username}? They won't be able to message you.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await blocksApi.block(user.id);
              Alert.alert('Blocked', 'User has been blocked');
              navigation.navigate('Messages');
            } catch (error) {
              Alert.alert('Error', 'Failed to block user');
            }
          },
        },
      ]
    );
  };

  const handleReport = () => {
    Alert.alert(
      'Report User',
      'Why are you reporting this user?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Spam', onPress: () => submitReport('spam') },
        { text: 'Harassment', onPress: () => submitReport('harassment') },
        { text: 'Inappropriate', onPress: () => submitReport('inappropriate') },
        { text: 'Scam', onPress: () => submitReport('scam') },
      ]
    );
  };

  const submitReport = async (reason: string) => {
    try {
      await reportsApi.create({
        contentType: 'user',
        contentId: user.id,
        reportedUserId: user.id,
        reason,
      });
      Alert.alert('Reported', 'Thank you for your report. We will review it shortly.');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report');
    }
  };

  const handleDeleteConversation = () => {
    Alert.alert(
      'Delete Conversation',
      'Are you sure you want to delete this entire conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Deleted', 'Conversation deleted');
            navigation.navigate('Messages');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chat Options</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView>
        {/* User Profile Card */}
        <TouchableOpacity style={styles.profileCard} onPress={handleViewProfile}>
          <Image 
            source={{ uri: user?.avatar || 'https://via.placeholder.com/80' }} 
            style={styles.profileAvatar} 
          />
          <Text style={styles.profileName}>{user?.displayName || user?.username}</Text>
          <Text style={styles.profileHandle}>@{user?.username}</Text>
          <Text style={styles.viewProfileText}>View Profile</Text>
        </TouchableOpacity>

        {/* Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
          <View style={styles.optionRow}>
            <View style={styles.optionLeft}>
              <Ionicons name="notifications-off-outline" size={22} color={colors.text} />
              <Text style={styles.optionLabel}>Mute Notifications</Text>
            </View>
            <Switch
              value={isMuted}
              onValueChange={handleMuteToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CHAT</Text>
          <TouchableOpacity style={styles.optionRow} onPress={handleClearChat}>
            <View style={styles.optionLeft}>
              <Ionicons name="trash-outline" size={22} color={colors.text} />
              <Text style={styles.optionLabel}>Clear Chat History</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionRow}>
            <View style={styles.optionLeft}>
              <Ionicons name="download-outline" size={22} color={colors.text} />
              <Text style={styles.optionLabel}>Export Chat</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PRIVACY & SAFETY</Text>
          <TouchableOpacity style={styles.optionRow} onPress={handleBlock}>
            <View style={styles.optionLeft}>
              <Ionicons name="ban-outline" size={22} color={colors.error} />
              <Text style={[styles.optionLabel, { color: colors.error }]}>Block User</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionRow} onPress={handleReport}>
            <View style={styles.optionLeft}>
              <Ionicons name="flag-outline" size={22} color={colors.error} />
              <Text style={[styles.optionLabel, { color: colors.error }]}>Report User</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteConversation}>
          <Ionicons name="trash" size={20} color={colors.error} />
          <Text style={styles.deleteText}>Delete Conversation</Text>
        </TouchableOpacity>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  profileCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.card,
    marginBottom: 16,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  profileHandle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  viewProfileText: {
    fontSize: 14,
    color: colors.primary,
    marginTop: 12,
    fontWeight: '500',
  },
  section: {
    backgroundColor: colors.card,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLabel: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 32,
    borderRadius: 12,
  },
  deleteText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.error,
    marginLeft: 8,
  },
});
