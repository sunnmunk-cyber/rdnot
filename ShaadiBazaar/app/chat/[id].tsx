import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Linking,
} from "react-native";
import { useRouter, useLocalSearchParams, useNavigation } from "expo-router";
import { Send, Paperclip, Phone, Video, ChevronLeft } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { FontWeight } from "@/types/styles";
import { useWeddingStore } from "@/stores/wedding-store";

// Mock messages
const MOCK_MESSAGES = [
  {
    id: "1",
    text: "Hi! I'm interested in booking your venue for my wedding.",
    sender: "user",
    timestamp: "10:30 AM",
  },
  {
    id: "2",
    text: "Hello! Thank you for reaching out. We'd be delighted to host your special day. What date are you looking at?",
    sender: "vendor",
    timestamp: "10:32 AM",
  },
  {
    id: "3",
    text: "We're planning for June 15, 2024. Do you have availability?",
    sender: "user",
    timestamp: "10:35 AM",
  },
  {
    id: "4",
    text: "Yes, we have availability for that date. Would you like to schedule a visit to see the venue?",
    sender: "vendor",
    timestamp: "10:40 AM",
  },
];

export default function ChatScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams();
  const { vendors } = useWeddingStore();
  const scrollViewRef = useRef<ScrollView>(null);

  const vendorId = Array.isArray(id) ? id[0] : id;
  const vendor = vendors.find(v => v.id === vendorId);
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [inputText, setInputText] = useState("");
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  // Debug logging
  useEffect(() => {
    console.log('=== Chat Screen Debug ===');
    console.log('Vendor ID from URL:', vendorId);
    console.log('Total vendors in store:', vendors.length);
    console.log('Vendor IDs:', vendors.map(v => v.id));
    console.log('Vendor found:', !!vendor);
    if (vendor) {
      console.log('Vendor name:', vendor.name);
    }
  }, [vendorId, vendors, vendor]);

  // Set header with vendor name and actions
  useLayoutEffect(() => {
    if (vendor) {
      navigation.setOptions({
        headerLeft: () => (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
        ),
        headerTitle: () => (
          <TouchableOpacity 
            style={styles.headerTitleContainer}
            onPress={() => router.push(`/vendor/${vendor.id}` as any)}
          >
            <Image source={{ uri: vendor.coverImage }} style={styles.headerAvatar} />
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">
                {vendor.name}
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1} ellipsizeMode="tail">
                {vendor.category}
              </Text>
            </View>
          </TouchableOpacity>
        ),
        headerRight: () => (
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerActionButton}
              onPress={handlePhoneCall}
            >
              <Phone size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerActionButton}
              onPress={handleVideoCall}
            >
              <Video size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ),
      });
    }
  }, [navigation, vendor]);

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const handlePhoneCall = () => {
    if (vendor?.contact?.phone) {
      const phoneNumber = vendor.contact.phone.replace(/\s/g, '');
      Alert.alert(
        "Call Vendor",
        `Call ${vendor.name}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Call",
            onPress: () => Linking.openURL(`tel:${phoneNumber}`),
          },
        ]
      );
    }
  };

  const handleVideoCall = () => {
    Alert.alert(
      "Video Call",
      "Video calling feature coming soon!",
      [{ text: "OK" }]
    );
  };

  const sendMessage = () => {
    if (inputText.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: inputText.trim(),
        sender: "user",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...messages, newMessage]);
      setInputText("");
    }
  }; 
  if (!vendor) {
    return (
      <View style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: Colors.light.text, marginBottom: 8 }}>
            Vendor not found
          </Text>
          <Text style={{ fontSize: 14, color: Colors.light.textLight, textAlign: 'center', marginBottom: 20 }}>
            Looking for vendor ID: {vendorId}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: Colors.light.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 }}
            onPress={() => router.back()}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.sender === "user" ? styles.userMessage : styles.vendorMessage,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                message.sender === "user" ? styles.userMessageText : styles.vendorMessageText,
              ]}
            >
              {message.text}
            </Text>
            <Text
              style={[
                styles.messageTimestamp,
                message.sender === "user" ? styles.userTimestamp : styles.vendorTimestamp,
              ]}
            >
              {message.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachButton}>
          <Paperclip size={20} color={Colors.light.textLight} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={inputText}
          onChangeText={setInputText}
          placeholderTextColor={Colors.light.textLight}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <Send size={20} color={Colors.light.background} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 16,
    marginLeft: -4,
  },
  headerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.backgroundAlt,
  },
  headerTextContainer: {
    flex: 1,
    minWidth: 0, // Important for text truncation
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600" as FontWeight,
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
    marginRight: 8,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    marginLeft: 16,
    padding: 4,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageBubble: {
    maxWidth: "75%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: Colors.light.primary,
    borderBottomRightRadius: 4,
  },
  vendorMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#F3F4F6",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 2,
  },
  userMessageText: {
    color: "#FFFFFF",
  },
  vendorMessageText: {
    color: "#1F2937",
  },
  messageTimestamp: {
    fontSize: 11,
    alignSelf: "flex-end",
    marginTop: 2,
  },
  userTimestamp: {
    color: "rgba(255, 255, 255, 0.8)",
  },
  vendorTimestamp: {
    color: "#9CA3AF",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: 8,
  },
  attachButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.backgroundAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.light.text,
    maxHeight: 100,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});
