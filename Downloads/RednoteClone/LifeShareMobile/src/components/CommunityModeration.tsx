import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface Member {
  id: string;
  username: string;
  avatar: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: string;
}

interface CommunityModerationProps {
  communityId: string;
  communityName: string;
  onClose: () => void;
}

const mockMembers: Member[] = [
  { id: '1', username: 'admin_user', avatar: 'https://picsum.photos/50/50?random=210', role: 'admin', joinedAt: '2024-01-01' },
  { id: '2', username: 'mod_sarah', avatar: 'https://picsum.photos/50/50?random=211', role: 'moderator', joinedAt: '2024-02-15' },
  { id: '3', username: 'member_john', avatar: 'https://picsum.photos/50/50?random=212', role: 'member', joinedAt: '2024-03-20' },
  { id: '4', username: 'member_emma', avatar: 'https://picsum.photos/50/50?random=213', role: 'member', joinedAt: '2024-04-10' },
];

const reportedContent = [
  { id: '1', type: 'post', reason: 'Spam', reportedBy: 'user1', createdAt: '2h ago' },
  { id: '2', type: 'comment', reason: 'Harassment', reportedBy: 'user2', createdAt: '5h ago' },
  { id: '3', type: 'post', reason: 'Inappropriate', reportedBy: 'user3', createdAt: '1d ago' },
];

export default function CommunityModeration({
  communityId,
  communityName,
  onClose,
}: CommunityModerationProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'members' | 'reports'>('settings');
  const [settings, setSettings] = useState({
    requireApproval: false,
    allowPosts: true,
    allowComments: true,
    restrictedWords: '',
  });
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const renderMember = ({ item }: { item: Member }) => (
    <TouchableOpacity
      style={styles.memberItem}
      onPress={() => {
        setSelectedMember(item);
        setShowMemberModal(true);
      }}
    >
      <Image source={{ uri: item.avatar }} style={styles.memberAvatar} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberUsername}>{item.username}</Text>
        <Text style={styles.memberRole}>{item.role}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  const renderReport = ({ item }: { item: typeof reportedContent[0] }) => (
    <View style={styles.reportItem}>
      <View style={styles.reportHeader}>
        <View style={styles.reportBadge}>
          <Text style={styles.reportType}>{item.type}</Text>
        </View>
        <Text style={styles.reportTime}>{item.createdAt}</Text>
      </View>
      <Text style={styles.reportReason}>Reason: {item.reason}</Text>
      <Text style={styles.reportedBy}>Reported by: {item.reportedBy}</Text>
      <View style={styles.reportActions}>
        <TouchableOpacity style={styles.reportActionBtn}>
          <Text style={styles.reportActionText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.reportActionBtn, styles.reportActionBtnDanger]}>
          <Text style={styles.reportActionTextDanger}>Remove</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.reportActionBtn}>
          <Text style={styles.reportActionText}>Dismiss</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Moderation</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.tabs}>
        {(['settings', 'members', 'reports'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {activeTab === 'settings' && (
          <View style={styles.settingsContainer}>
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Require Post Approval</Text>
                <Text style={styles.settingDesc}>
                  New posts must be approved by moderators
                </Text>
              </View>
              <Switch
                value={settings.requireApproval}
                onValueChange={(value) =>
                  setSettings({ ...settings, requireApproval: value })
                }
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Allow Posts</Text>
                <Text style={styles.settingDesc}>Members can create posts</Text>
              </View>
              <Switch
                value={settings.allowPosts}
                onValueChange={(value) =>
                  setSettings({ ...settings, allowPosts: value })
                }
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Allow Comments</Text>
                <Text style={styles.settingDesc}>Members can comment on posts</Text>
              </View>
              <Switch
                value={settings.allowComments}
                onValueChange={(value) =>
                  setSettings({ ...settings, allowComments: value })
                }
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View style={styles.settingSection}>
              <Text style={styles.sectionTitle}>Restricted Words</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Enter words separated by commas..."
                placeholderTextColor={colors.textMuted}
                value={settings.restrictedWords}
                onChangeText={(value) =>
                  setSettings({ ...settings, restrictedWords: value })
                }
                multiline
              />
            </View>
          </View>
        )}

        {activeTab === 'members' && (
          <FlatList
            data={mockMembers}
            renderItem={renderMember}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}

        {activeTab === 'reports' && (
          <FlatList
            data={reportedContent}
            renderItem={renderReport}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={60} color={colors.success} />
                <Text style={styles.emptyText}>No pending reports</Text>
              </View>
            }
          />
        )}
      </ScrollView>

      {/* Member Action Modal */}
      <Modal visible={showMemberModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedMember && (
              <>
                <View style={styles.modalHeader}>
                  <Image source={{ uri: selectedMember.avatar }} style={styles.modalAvatar} />
                  <Text style={styles.modalUsername}>{selectedMember.username}</Text>
                  <Text style={styles.modalRole}>{selectedMember.role}</Text>
                </View>

                <TouchableOpacity style={styles.modalAction}>
                  <Ionicons name="shield-outline" size={22} color={colors.text} />
                  <Text style={styles.modalActionText}>Make Moderator</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.modalAction}>
                  <Ionicons name="volume-mute-outline" size={22} color={colors.text} />
                  <Text style={styles.modalActionText}>Mute Member</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.modalAction, styles.modalActionDanger]}>
                  <Ionicons name="ban-outline" size={22} color={colors.error} />
                  <Text style={styles.modalActionTextDanger}>Ban from Community</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={() => setShowMemberModal(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.primary,
  },
  content: {
    flex: 1,
  },
  settingsContainer: {
    padding: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  settingDesc: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  settingSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberUsername: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  memberRole: {
    fontSize: 13,
    color: colors.textMuted,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  reportItem: {
    backgroundColor: colors.card,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportBadge: {
    backgroundColor: colors.warning + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  reportType: {
    fontSize: 12,
    color: colors.warning,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  reportTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  reportReason: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  reportedBy: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 12,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 8,
  },
  reportActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: colors.surface,
  },
  reportActionBtnDanger: {
    backgroundColor: colors.error + '15',
  },
  reportActionText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  reportActionTextDanger: {
    color: colors.error,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textMuted,
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 12,
  },
  modalUsername: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  modalRole: {
    fontSize: 14,
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  modalAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  modalActionDanger: {
    borderBottomWidth: 0,
  },
  modalActionText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
  },
  modalActionTextDanger: {
    color: colors.error,
    marginLeft: 12,
    fontSize: 16,
  },
  modalCancel: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: colors.textMuted,
  },
});
