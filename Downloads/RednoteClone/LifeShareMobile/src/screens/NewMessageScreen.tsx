import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { searchApi } from '../services/api';
import { useQuery } from '@tanstack/react-query';
import { User } from '../types';
import { ArrowLeft, Search, X } from 'lucide-react-native';

export default function NewMessageScreen() {
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['userSearch', searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const response = await searchApi.users(searchQuery);
      return response.data;
    },
    enabled: searchQuery.length > 1,
  });

  const toggleUserSelection = (user: User) => {
    setSelectedUsers(prev => {
      const exists = prev.find(u => u.id === user.id);
      if (exists) {
        return prev.filter(u => u.id !== user.id);
      }
      return [...prev, user];
    });
  };

  const startConversation = () => {
    if (selectedUsers.length === 0) return;
    
    // For single user, navigate directly to chat
    // For multiple users, would create a group chat (not implemented yet)
    const user = selectedUsers[0];
    navigation.replace('Chat', { 
      user,
      // conversationId would be created by backend or fetched
    });
  };

  const renderSelectedUser = (user: User) => (
    <TouchableOpacity 
      key={user.id}
      style={styles.selectedChip}
      onPress={() => toggleUserSelection(user)}
    >
      <Image 
        source={{ uri: user.avatar || 'https://via.placeholder.com/24' }} 
        style={styles.chipAvatar} 
      />
      <Text style={styles.chipName}>{user.username}</Text>
      <X size={14} color={colors.textMuted} />
    </TouchableOpacity>
  );

  const renderUserItem = ({ item }: { item: User }) => {
    const isSelected = selectedUsers.some(u => u.id === item.id);
    
    return (
      <TouchableOpacity
        style={[styles.userItem, isSelected && styles.userItemSelected]}
        onPress={() => toggleUserSelection(item)}
      >
        <Image 
          source={{ uri: item.avatar || 'https://via.placeholder.com/50' }} 
          style={styles.userAvatar} 
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.displayName || item.username}</Text>
          <Text style={styles.userHandle}>@{item.username}</Text>
        </View>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Message</Text>
        <TouchableOpacity 
          style={[styles.nextButton, selectedUsers.length === 0 && styles.nextButtonDisabled]}
          onPress={startConversation}
          disabled={selectedUsers.length === 0}
        >
          <Text style={[styles.nextText, selectedUsers.length === 0 && styles.nextTextDisabled]}>
            Chat
          </Text>
        </TouchableOpacity>
      </View>

      {/* To: Field with selected users */}
      <View style={styles.toContainer}>
        <Text style={styles.toLabel}>To:</Text>
        <View style={styles.selectedContainer}>
          {selectedUsers.map(renderSelectedUser)}
          <TextInput
            style={styles.toInput}
            placeholder={selectedUsers.length === 0 ? "Search people..." : ""}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      </View>

      {/* Search Results */}
      {searchQuery.length > 0 ? (
        <FlatList
          data={searchResults}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            isLoading ? (
              <Text style={styles.emptyText}>Searching...</Text>
            ) : (
              <Text style={styles.emptyText}>No users found</Text>
            )
          }
        />
      ) : (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Suggested</Text>
          <Text style={styles.suggestionsHint}>Start typing to search for people</Text>
        </View>
      )}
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
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  nextButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 20,
  },
  nextButtonDisabled: {
    backgroundColor: colors.border,
  },
  nextText: {
    color: colors.white,
    fontWeight: '600',
  },
  nextTextDisabled: {
    color: colors.textMuted,
  },
  toContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toLabel: {
    fontSize: 16,
    color: colors.textMuted,
    marginRight: 8,
    marginTop: 8,
  },
  selectedContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '20',
    borderRadius: 16,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 6,
  },
  chipName: {
    fontSize: 14,
    color: colors.primary,
    marginRight: 4,
  },
  toInput: {
    flex: 1,
    minWidth: 100,
    fontSize: 16,
    color: colors.text,
    paddingVertical: 8,
  },
  listContent: {
    paddingBottom: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  userItemSelected: {
    backgroundColor: colors.primary + '10',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userInfo: {
    flex: 1,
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
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  suggestionsContainer: {
    padding: 24,
    alignItems: 'center',
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  suggestionsHint: {
    fontSize: 14,
    color: colors.textMuted,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    padding: 24,
  },
});
