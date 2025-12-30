import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Search, Users, MessageCircle, User } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { communitiesApi, usersApi, messagesApi } from '../services/api';
import { useQuery } from '@tanstack/react-query';

export default function MessagesSearchScreen() {
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState('');

  // Search results for people/chats
  const { data: searchResults = [] } = useQuery({
    queryKey: ['messages-search', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      try {
        const response = await usersApi.search(searchQuery);
        return response.data;
      } catch (e) {
        return [];
      }
    },
    enabled: searchQuery.length > 0,
  });

  const [recentSearches, setRecentSearches] = useState([
    'Photography Tips',
    'Cooking Classes',
    'Outdoor Adventures'
  ]);

  // Discover Communities
  const { data: communities = [] } = useQuery({
    queryKey: ['discover-communities'],
    queryFn: async () => {
      try {
        const response = await communitiesApi.getAll();
        const baseData = response.data || [];
        // Add some variety if backend is sparse
        if (baseData.length < 3) {
          return [
            ...baseData,
            { id: 'c1', name: 'Photography Club', memberCount: 1250, imageUrl: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=200' },
            { id: 'c2', name: 'Healthy Eaters', memberCount: 3400, imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=200' },
            { id: 'c3', name: 'Tech Talk', memberCount: 890, imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200' },
          ];
        }
        return baseData;
      } catch (e) {
        return [];
      }
    },
  });

  const renderCommunityItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.communityItem}
      onPress={() => navigation.navigate('CommunityDetail', { communityId: item.id })}
    >
      <Image source={{ uri: item.imageUrl || 'https://via.placeholder.com/60' }} style={styles.communityImage} />
      <View style={styles.communityInfo}>
        <Text style={styles.communityName}>{item.name}</Text>
        <Text style={styles.communityMembers}>{item.memberCount || 0} members</Text>
      </View>
      <TouchableOpacity style={styles.joinButton}>
        <Text style={styles.joinButtonText}>Join</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderSearchResult = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.searchResultItem}
      onPress={() => navigation.navigate('Chat', { user: item })}
    >
      <Image source={{ uri: item.avatar || 'https://via.placeholder.com/40' }} style={styles.searchResultAvatar} />
      <View style={styles.searchResultInfo}>
        <Text style={styles.searchResultName}>{item.displayName || item.username}</Text>
        <Text style={styles.searchResultUsername}>@{item.username}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.searchBarContainer}>
          <Search size={18} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search chats and people"
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>

        <ScrollView style={styles.content}>
          {searchQuery.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>CHATS & PEOPLE</Text>
              {searchResults.length > 0 ? (
                searchResults.map((item: any) => (
                  <View key={item.id}>
                    {renderSearchResult({ item })}
                  </View>
                ))
              ) : (
                <Text style={styles.noResults}>No results found</Text>
              )}
            </View>
          ) : (
            <>
              {recentSearches.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>RECENT SEARCHES</Text>
                    <TouchableOpacity onPress={() => setRecentSearches([])}>
                      <Text style={styles.clearAllText}>Clear All</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.recentGrid}>
                    {recentSearches.map((query, index) => (
                      <TouchableOpacity 
                        key={index} 
                        style={styles.recentItem}
                        onPress={() => setSearchQuery(query)}
                      >
                        <Text style={styles.recentText}>{query}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>DISCOVER COMMUNITIES</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Communities')}>
                    <Text style={styles.seeAllText}>See All</Text>
                  </TouchableOpacity>
                </View>
                {communities.map((item: any) => (
                  <View key={item.id}>
                    {renderCommunityItem({ item })}
                  </View>
                ))}
              </View>
            </>
          )}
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
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  searchBarContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  cancelButton: {
    paddingLeft: 12,
  },
  cancelText: {
    color: colors.text,
    fontSize: 15,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  seeAllText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  communityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  communityImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  communityInfo: {
    flex: 1,
    marginLeft: 12,
  },
  communityName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  communityMembers: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  joinButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 15,
  },
  joinButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  searchResultAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  searchResultInfo: {
    marginLeft: 12,
  },
  searchResultName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  searchResultUsername: {
    fontSize: 13,
    color: colors.textMuted,
  },
  noResults: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 20,
  },
  clearAllText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  recentItem: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  recentText: {
    fontSize: 13,
    color: colors.text,
  },
});
