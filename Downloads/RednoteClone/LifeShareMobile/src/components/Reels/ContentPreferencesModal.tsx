import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

interface ContentPreferencesModalProps {
  visible: boolean;
  onClose: () => void;
  user?: { username: string; avatar: string };
}

export default function ContentPreferencesModal({
  visible,
  onClose,
  user,
}: ContentPreferencesModalProps) {
  const [muteUser, setMuteUser] = useState(false);
  const [restrictUser, setRestrictUser] = useState(false);
  const [hideComments, setHideComments] = useState(false);

  const handleBlock = () => {
    console.log('Block user:', user?.username);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <View style={styles.handle} />
              
              <Text style={styles.title}>Content Preferences</Text>
              
              {user && (
                <View style={styles.userSection}>
                  <Image source={{ uri: user.avatar }} style={styles.avatar} />
                  <Text style={styles.username}>@{user.username}</Text>
                </View>
              )}

              <View style={styles.optionsList}>
                <View style={styles.optionRow}>
                  <View style={styles.optionLeft}>
                    <Ionicons name="volume-mute-outline" size={24} color="#fff" />
                    <View style={styles.optionTextContainer}>
                      <Text style={styles.optionTitle}>Mute @{user?.username || 'user'}</Text>
                      <Text style={styles.optionDesc}>You won't see their posts in your feed</Text>
                    </View>
                  </View>
                  <Switch
                    value={muteUser}
                    onValueChange={setMuteUser}
                    trackColor={{ false: '#444', true: colors.primary }}
                    thumbColor="#fff"
                  />
                </View>

                <View style={styles.optionRow}>
                  <View style={styles.optionLeft}>
                    <Ionicons name="shield-outline" size={24} color="#fff" />
                    <View style={styles.optionTextContainer}>
                      <Text style={styles.optionTitle}>Restrict</Text>
                      <Text style={styles.optionDesc}>Their comments will only be visible to them</Text>
                    </View>
                  </View>
                  <Switch
                    value={restrictUser}
                    onValueChange={setRestrictUser}
                    trackColor={{ false: '#444', true: colors.primary }}
                    thumbColor="#fff"
                  />
                </View>

                <View style={styles.optionRow}>
                  <View style={styles.optionLeft}>
                    <Ionicons name="chatbubble-ellipses-outline" size={24} color="#fff" />
                    <View style={styles.optionTextContainer}>
                      <Text style={styles.optionTitle}>Hide Comments</Text>
                      <Text style={styles.optionDesc}>Hide their comments on your posts</Text>
                    </View>
                  </View>
                  <Switch
                    value={hideComments}
                    onValueChange={setHideComments}
                    trackColor={{ false: '#444', true: colors.primary }}
                    thumbColor="#fff"
                  />
                </View>

                <TouchableOpacity style={styles.blockOption} onPress={handleBlock}>
                  <Ionicons name="ban-outline" size={24} color={colors.error || '#ff4444'} />
                  <Text style={styles.blockText}>Block @{user?.username || 'user'}</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>Suggested Content</Text>

                <TouchableOpacity style={styles.listOption}>
                  <Ionicons name="eye-off-outline" size={24} color="#fff" />
                  <Text style={styles.listOptionText}>See less content like this</Text>
                  <Ionicons name="chevron-forward" size={20} color="#666" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.listOption}>
                  <Ionicons name="musical-notes-outline" size={24} color="#fff" />
                  <Text style={styles.listOptionText}>See less with this sound</Text>
                  <Ionicons name="chevron-forward" size={20} color="#666" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.listOption}>
                  <Ionicons name="pricetag-outline" size={24} color="#fff" />
                  <Text style={styles.listOptionText}>Manage interests</Text>
                  <Ionicons name="chevron-forward" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.doneButton} onPress={onClose}>
                <Text style={styles.doneButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#666',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  optionsList: {
    marginBottom: 20,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  optionDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  blockOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  blockText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.error || '#ff4444',
    marginLeft: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  listOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  listOptionText: {
    fontSize: 15,
    color: '#fff',
    marginLeft: 15,
    flex: 1,
  },
  doneButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
