import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, Search, UserPlus, QrCode, Mail, Share2 } from 'lucide-react-native';
import { colors } from '../theme/colors';

export default function AddFriendsScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');

  const inviteOptions = [
    { icon: <QrCode size={24} color="#4D94FF" />, label: 'Scan QR Code', onPress: () => navigation.navigate('Scan' as never) },
    { icon: <Mail size={24} color="#FF944D" />, label: 'Invite Contacts', onPress: () => {} },
    { icon: <Share2 size={24} color="#4DFF4D" />, label: 'Share Profile', onPress: () => {} },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Add Friends</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search username or ID"
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>INVITE FRIENDS</Text>
        <View style={styles.inviteGrid}>
          {inviteOptions.map((option, index) => (
            <TouchableOpacity key={index} style={styles.inviteItem} onPress={option.onPress}>
              <View style={styles.inviteIconContainer}>
                {option.icon}
              </View>
              <Text style={styles.inviteLabel}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>SUGGESTED FOR YOU</Text>
        <View style={styles.emptyState}>
          <UserPlus size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>Find people you know on LifeShare</Text>
        </View>
      </View>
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
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  searchContainer: {
    padding: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: colors.text,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  inviteGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inviteItem: {
    alignItems: 'center',
    width: '30%',
  },
  inviteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  inviteLabel: {
    fontSize: 12,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    color: colors.textMuted,
    fontSize: 14,
  },
});
