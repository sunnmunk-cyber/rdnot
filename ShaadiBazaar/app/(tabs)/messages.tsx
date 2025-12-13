import React, { useState, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Modal,
  Pressable,
} from "react-native";
import { useRouter, useNavigation } from "expo-router";
import { Search, MessageCircle, MoreVertical, Edit, Trash2, Ban, AlertCircle, X } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { FontWeight } from "@/types/styles";

// Mock conversation data
const CONVERSATIONS = [
  {
    id: "1",
    vendorId: "1",
    vendorName: "Royal Palace Banquet",
    vendorCategory: "Venue",
    vendorImage: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3",
    lastMessage: "Yes, we have availability for that date. Would you like to schedule a visit?",
    timestamp: "2 hours ago",
    unreadCount: 2,
  },
  {
    id: "2",
    vendorId: "2",
    vendorName: "Mehendi Magic by Priya",
    vendorCategory: "Mehendi Artist",
    vendorImage: "https://images.unsplash.com/photo-1619451334792-150fd785ee74",
    lastMessage: "I can do both traditional and contemporary designs. Let me show you my portfolio.",
    timestamp: "5 hours ago",
    unreadCount: 1,
  },
  {
    id: "3",
    vendorId: "3",
    vendorName: "Glamour Photography",
    vendorCategory: "Photography",
    vendorImage: "https://images.unsplash.com/photo-1519741497674-611481863552",
    lastMessage: "Great! I've sent you the package details. Let me know if you have any questions.",
    timestamp: "1 day ago",
    unreadCount: 0,
  },
  {
    id: "4",
    vendorId: "4",
    vendorName: "Divine Decorators",
    vendorCategory: "Decoration",
    vendorImage: "https://images.unsplash.com/photo-1519654793190-2e8a4806f1f2",
    lastMessage: "Thank you for your interest! We'd love to work with you.",
    timestamp: "2 days ago",
    unreadCount: 0,
  },
];

export default function MessagesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<typeof CONVERSATIONS[0] | null>(null);

  const filteredConversations = CONVERSATIONS.filter(conv =>
    conv.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.vendorCategory.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = CONVERSATIONS.reduce((sum, conv) => sum + conv.unreadCount, 0);

  // Set header with unread count badge
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => router.push("/vendors")}
          >
            <Edit size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  const openChat = (vendorId: string) => {
    router.push(`/chat/${vendorId}` as any);
  };

  const handleLongPress = (item: typeof CONVERSATIONS[0]) => {
    console.log('Three-dot menu clicked for:', item.vendorName);
    setSelectedConversation(item);
    setShowOptionsModal(true);
  };

  const handleDeleteConversation = () => {
    setShowOptionsModal(false);
    setTimeout(() => {
      Alert.alert(
        "Delete Conversation",
        `Delete conversation with ${selectedConversation?.vendorName}?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: () => console.log("Deleted") }
        ]
      );
    }, 300);
  };

  const handleBlockVendor = () => {
    setShowOptionsModal(false);
    setTimeout(() => {
      Alert.alert(
        "Block Vendor",
        `Block ${selectedConversation?.vendorName}?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Block", style: "destructive", onPress: () => console.log("Blocked") }
        ]
      );
    }, 300);
  };

  const handleReport = () => {
    setShowOptionsModal(false);
    setTimeout(() => {
      Alert.alert(
        "Report Vendor",
        "Why are you reporting this vendor?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Spam", onPress: () => console.log("Reported as spam") },
          { text: "Inappropriate", onPress: () => console.log("Reported as inappropriate") }
        ]
      );
    }, 300);
  };

  const renderConversation = ({ item }: { item: typeof CONVERSATIONS[0] }) => (
    <View style={styles.conversationWrapper}>
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={() => openChat(item.vendorId)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <Image source={{ uri: item.vendorImage }} style={styles.vendorImage} />
          {item.unreadCount > 0 && <View style={styles.onlineDot} />}
        </View>
        
        <View style={styles.conversationContent}>
          <View style={styles.topRow}>
            <Text style={styles.vendorName} numberOfLines={1}>
              {item.vendorName}
            </Text>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
          </View>
          
          <Text style={styles.vendorCategory}>{item.vendorCategory}</Text>
          
          <View style={styles.messageRow}>
            <Text
              style={[
                styles.lastMessage,
                item.unreadCount > 0 && styles.unreadMessage,
              ]}
              numberOfLines={1}
            >
              {item.lastMessage}
            </Text>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
    
    <TouchableOpacity
      style={styles.moreButton}
      onPress={() => {
        console.log('Button pressed!');
        handleLongPress(item);
      }}
      activeOpacity={0.5}
    >
      <MoreVertical size={24} color={Colors.light.text} strokeWidth={2} />
    </TouchableOpacity>
  </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <MessageCircle size={56} color={Colors.light.textLight} strokeWidth={1.5} />
      </View>
      <Text style={styles.emptyStateTitle}>No Messages Yet</Text>
      <Text style={styles.emptyStateText}>
        Start a conversation with vendors{'\n'}from the Vendors tab
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={18} color={Colors.light.textLight} strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={Colors.light.textLight}
          />
        </View>
      </View>

      {/* Conversations List */}
      <FlatList
        data={filteredConversations}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={filteredConversations.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Options Modal */}
      <Modal
        visible={showOptionsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOptionsModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowOptionsModal(false)}>
          <View style={styles.optionsModal}>
            <View style={styles.optionsHeader}>
              <Text style={styles.optionsTitle}>{selectedConversation?.vendorName}</Text>
              <TouchableOpacity onPress={() => setShowOptionsModal(false)}>
                <X size={24} color={Colors.light.textLight} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.optionItem} onPress={handleDeleteConversation}>
              <Trash2 size={20} color={Colors.light.error} />
              <Text style={[styles.optionText, styles.optionTextDanger]}>Delete Conversation</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionItem} onPress={handleBlockVendor}>
              <Ban size={20} color={Colors.light.error} />
              <Text style={[styles.optionText, styles.optionTextDanger]}>Block Vendor</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionItem} onPress={handleReport}>
              <AlertCircle size={20} color={Colors.light.textLight} />
              <Text style={styles.optionText}>Report</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.optionItem, styles.cancelOption]} 
              onPress={() => setShowOptionsModal(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: Colors.light.background,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    paddingVertical: 0,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  conversationWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.background,
  },
  conversationItem: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 8,
    backgroundColor: Colors.light.background,
  },
  moreButton: {
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 48,
    minHeight: 48,
    backgroundColor: Colors.light.backgroundAlt,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginLeft: 84,
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  vendorImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.backgroundAlt,
  },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.light.primary,
    borderWidth: 2,
    borderColor: Colors.light.background,
  },
  conversationContent: {
    flex: 1,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  vendorName: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 11,
    color: Colors.light.textLight,
    fontWeight: "500" as FontWeight,
  },
  vendorCategory: {
    fontSize: 12,
    color: Colors.light.textLight,
    marginBottom: 4,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    flex: 1,
    marginRight: 8,
  },
  unreadMessage: {
    color: Colors.light.text,
    fontWeight: "600" as FontWeight,
  },
  unreadBadge: {
    backgroundColor: Colors.light.primary,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: "700" as FontWeight,
    color: Colors.light.background,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.light.backgroundAlt,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "700" as FontWeight,
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: "center",
    lineHeight: 22,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  optionsModal: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  optionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  optionsTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingHorizontal: 20,
    gap: 12,
  },
  optionText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    fontWeight: '500' as FontWeight,
  },
  optionTextDanger: {
    color: Colors.light.error,
  },
  cancelOption: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    fontWeight: '600' as FontWeight,
    textAlign: 'center',
  },
});
