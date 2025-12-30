import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Image, ScrollView, Dimensions, Animated, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

interface PlaceholderProps {
  title: string;
  icon?: string;
}

const PlaceholderScreen = ({ title }: PlaceholderProps) => {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>This feature is coming soon!</Text>
      </View>
    </SafeAreaView>
  );
};


// Mock Data
const SUGGESTED_FRIENDS = [
  { id: '1', name: 'Sarah Wilson', username: '@sarahw', avatar: 'https://randomuser.me/api/portraits/women/1.jpg' },
  { id: '2', name: 'Mike Johnson', username: '@mikej', avatar: 'https://randomuser.me/api/portraits/men/2.jpg' },
  { id: '3', name: 'Emily Davis', username: '@emilyd', avatar: 'https://randomuser.me/api/portraits/women/3.jpg' },
];

const MOCK_ORDERS = [
  { id: '1234', date: '2024-03-15', status: 'Delivered', total: '$45.00', items: 2 },
  { id: '1235', date: '2024-03-20', status: 'Processing', total: '$120.50', items: 1 },
];

const FAQS = [
  { id: '1', question: 'How do I reset my password?', answer: 'Go to Settings > Security > Reset Password.' },
  { id: '2', question: 'Where can I see my orders?', answer: 'You can view orders from the Sidebar > Orders menu.' },
  { id: '3', question: 'How to contact support?', answer: 'Email us at support@lifeshare.app' },
];

// --- Functional Screens ---

export const AddFriendsScreen = () => {
  const navigation = useNavigation<any>();
    return (
        <SafeAreaView style={styles.container}>
             <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add Friends</Text>
                <View style={{ width: 24 }} />
            </View>
            <View style={{ padding: 16 }}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={colors.textMuted} />
                    <TextInput 
                        placeholder="Search users..." 
                        placeholderTextColor={colors.textMuted}
                        style={styles.searchInput}
                    />
                </View>
                <Text style={styles.sectionTitle}>Suggested for You</Text>
                <FlatList
                    data={SUGGESTED_FRIENDS}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <View style={styles.friendItem}>
                            <Image source={{ uri: item.avatar }} style={styles.friendAvatar} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.friendName}>{item.name}</Text>
                                <Text style={styles.friendUsername}>{item.username}</Text>
                            </View>
                            <TouchableOpacity style={styles.followButton}>
                                <Text style={styles.followButtonText}>Follow</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                />
            </View>
        </SafeAreaView>
    );
};

export const OrdersScreen = () => {
  const navigation = useNavigation<any>();
    return (
        <SafeAreaView style={styles.container}>
             <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Orders</Text>
                <View style={{ width: 24 }} />
            </View>
            <FlatList
                data={MOCK_ORDERS}
                keyExtractor={item => item.id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item }) => (
                    <View style={styles.orderCard}>
                        <View style={styles.orderRow}>
                            <Text style={styles.orderId}>Order #{item.id}</Text>
                            <Text style={[styles.orderStatus, { color: item.status === 'Delivered' ? colors.success : colors.primary }]}>
                                {item.status}
                            </Text>
                        </View>
                        <Text style={styles.orderDate}>{item.date}</Text>
                        <View style={styles.orderDivider} />
                        <View style={styles.orderRow}>
                            <Text style={styles.orderText}>{item.items} Items</Text>
                            <Text style={styles.orderTotal}>{item.total}</Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: colors.textMuted }}>No orders found</Text>}
            />
        </SafeAreaView>
    );
};

export const ScanScreen = () => {
     const navigation = useNavigation();
     const scanAnim = React.useRef(new Animated.Value(0)).current;

     React.useEffect(() => {
         Animated.loop(
             Animated.sequence([
                 Animated.timing(scanAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
                 Animated.timing(scanAnim, { toValue: 0, duration: 2000, useNativeDriver: true })
             ])
         ).start();
     }, []);

     const translateY = scanAnim.interpolate({
         inputRange: [0, 1],
         outputRange: [0, 250] // Height of frame
     });

     return (
        <SafeAreaView style={[styles.container, { backgroundColor: 'black' }]}>
             {/* Mock Camera View */}
             <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
                style={[StyleSheet.absoluteFill, { opacity: 0.5 }]} 
             />
             
             <View style={[styles.header, { borderBottomWidth: 0, backgroundColor: 'transparent', zIndex: 10 }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color="white" />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: 'white' }]}>Scan QR</Text>
                <TouchableOpacity onPress={() => Alert.alert('Flash', 'Toggle Flash')}>
                    <Ionicons name="flash-outline" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <View style={styles.cameraPlaceholder}>
                <View style={styles.scanFrame}>
                    <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
                    <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
                    <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
                    <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
                    
                    <Animated.View style={{ 
                        width: '100%', 
                        height: 2, 
                        backgroundColor: colors.primary, 
                        transform: [{ translateY }],
                        shadowColor: colors.primary,
                        shadowOpacity: 0.8,
                        shadowRadius: 10,
                        elevation: 5
                    }} />
                </View>
                <Text style={{ color: 'white', marginTop: 32, opacity: 0.8, backgroundColor: 'rgba(0,0,0,0.5)', padding: 8, borderRadius: 8 }}>
                    Align QR code within the frame to scan
                </Text>
                
                <TouchableOpacity 
                    style={{ marginTop: 48, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30 }}
                    onPress={() => Alert.alert('My Code', 'Show user QR code')}
                >
                    <Ionicons name="qr-code-outline" size={20} color="white" style={{ marginRight: 8 }} />
                    <Text style={{ color: 'white', fontWeight: '600' }}>My QR Code</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
     );
};

export const HelpCenterScreen = () => {
    const navigation = useNavigation();
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help Center</Text>
                <View style={{ width: 24 }} />
            </View>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                {FAQS.map(faq => (
                    <View key={faq.id} style={styles.faqItem}>
                        <Text style={styles.faqQuestion}>{faq.question}</Text>
                        <Text style={styles.faqAnswer}>{faq.answer}</Text>
                    </View>
                ))}
                
                <TouchableOpacity style={styles.contactButton}>
                    <Ionicons name="mail-outline" size={20} color="white" />
                    <Text style={styles.contactButtonText}>Contact Support</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

// --- DraftsScreen ---
const MOCK_DRAFTS = [
  { id: '1', type: 'image', thumbnail: 'https://picsum.photos/200/300?random=1', caption: 'Beautiful sunset...', updatedAt: '2 hours ago' },
  { id: '2', type: 'video', thumbnail: 'https://picsum.photos/200/300?random=2', caption: 'Travel vlog coming soon', updatedAt: '1 day ago' },
  { id: '3', type: 'text', thumbnail: null, caption: 'My thoughts on productivity...', updatedAt: '3 days ago' },
];

export const DraftsScreen = () => {
  const navigation = useNavigation<any>();
  const [drafts, setDrafts] = useState(MOCK_DRAFTS);

  const handleDelete = (id: string) => {
    Alert.alert('Delete Draft', 'Are you sure you want to delete this draft?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setDrafts(d => d.filter(item => item.id !== id)) },
    ]);
  };

  const handleEdit = (draft: any) => {
    navigation.navigate('CreateText', { draft });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Drafts</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={drafts}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Ionicons name="document-outline" size={64} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 16, fontSize: 16 }}>No drafts saved</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.draftItem} onPress={() => handleEdit(item)}>
            {item.thumbnail ? (
              <Image source={{ uri: item.thumbnail }} style={styles.draftThumbnail} />
            ) : (
              <View style={[styles.draftThumbnail, { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }]}>
                <Ionicons name="document-text-outline" size={28} color={colors.textMuted} />
              </View>
            )}
            <View style={styles.draftInfo}>
              <Text style={styles.draftCaption} numberOfLines={2}>{item.caption}</Text>
              <Text style={styles.draftTime}>{item.updatedAt}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 8 }}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

// --- CommentsScreen ---
const MOCK_USER_COMMENTS = [
  { id: '1', postId: 'p1', postImage: 'https://picsum.photos/100/100?random=10', comment: 'This is amazing! Love it 😍', likes: 12, time: '1 hour ago' },
  { id: '2', postId: 'p2', postImage: 'https://picsum.photos/100/100?random=11', comment: 'Great work, keep it up!', likes: 5, time: '2 days ago' },
  { id: '3', postId: 'p3', postImage: 'https://picsum.photos/100/100?random=12', comment: 'Where was this taken?', likes: 2, time: '1 week ago' },
];

export const CommentsScreen = () => {
  const navigation = useNavigation<any>();
  const [comments, setComments] = useState(MOCK_USER_COMMENTS);

  const handleDelete = (id: string) => {
    Alert.alert('Delete Comment', 'Are you sure you want to delete this comment?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setComments(c => c.filter(item => item.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Comments</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={comments}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Ionicons name="chatbubble-outline" size={64} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, marginTop: 16, fontSize: 16 }}>No comments yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.commentItem}
            onPress={() => navigation.navigate('PostDetail', { postId: item.postId })}
          >
            <Image source={{ uri: item.postImage }} style={styles.commentPostImage} />
            <View style={styles.commentInfo}>
              <Text style={styles.commentText} numberOfLines={2}>{item.comment}</Text>
              <View style={styles.commentMeta}>
                <Text style={styles.commentMetaText}>{item.time}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="heart" size={14} color={colors.primary} />
                  <Text style={[styles.commentMetaText, { marginLeft: 4 }]}>{item.likes}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 8 }}>
              <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

// --- HistoryScreen ---
const MOCK_HISTORY = {
  viewed: [
    { id: '1', type: 'post', image: 'https://picsum.photos/100/100?random=20', title: 'Travel Blog', author: '@wanderlust', time: '30 min ago' },
    { id: '2', type: 'reel', image: 'https://picsum.photos/100/100?random=21', title: 'Cooking Tips', author: '@chef_mike', time: '1 hour ago' },
    { id: '3', type: 'post', image: 'https://picsum.photos/100/100?random=22', title: 'Photography', author: '@lens_master', time: '2 hours ago' },
  ],
  searched: [
    { id: '1', query: 'Best cafes in NYC', time: '1 hour ago' },
    { id: '2', query: 'Travel tips 2024', time: '2 days ago' },
    { id: '3', query: 'Healthy recipes', time: '1 week ago' },
  ],
};

export const HistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<'viewed' | 'searched'>('viewed');
  const [viewedHistory, setViewedHistory] = useState(MOCK_HISTORY.viewed);
  const [searchHistory, setSearchHistory] = useState(MOCK_HISTORY.searched);

  const clearAll = () => {
    Alert.alert('Clear History', `Clear all ${activeTab} history?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => {
        if (activeTab === 'viewed') setViewedHistory([]);
        else setSearchHistory([]);
      }},
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>History</Text>
        <TouchableOpacity onPress={clearAll}>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>Clear</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'viewed' && styles.tabActive]} 
          onPress={() => setActiveTab('viewed')}
        >
          <Text style={[styles.tabText, activeTab === 'viewed' && styles.tabTextActive]}>Viewed</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'searched' && styles.tabActive]} 
          onPress={() => setActiveTab('searched')}
        >
          <Text style={[styles.tabText, activeTab === 'searched' && styles.tabTextActive]}>Searches</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'viewed' ? (
        <FlatList
          data={viewedHistory}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 60 }}>
              <Ionicons name="eye-outline" size={64} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 16 }}>No viewing history</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.historyItem} onPress={() => navigation.navigate('PostDetail', { postId: item.id })}>
              <Image source={{ uri: item.image }} style={styles.historyImage} />
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{item.title}</Text>
                <Text style={styles.historyAuthor}>{item.author}</Text>
              </View>
              <Text style={styles.historyTime}>{item.time}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={searchHistory}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 60 }}>
              <Ionicons name="search-outline" size={64} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 16 }}>No search history</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.searchHistoryItem} 
              onPress={() => navigation.navigate('Search', { query: item.query })}
            >
              <Ionicons name="time-outline" size={20} color={colors.textMuted} />
              <Text style={styles.searchQuery}>{item.query}</Text>
              <Text style={styles.historyTime}>{item.time}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

// --- GuidelinesScreen ---
const GUIDELINES = [
  { title: 'Respect Others', icon: 'heart-outline', content: 'Treat everyone with respect. No harassment, hate speech, or discrimination of any kind is allowed.' },
  { title: 'Be Authentic', icon: 'checkmark-circle-outline', content: 'Share genuine content. No impersonation, misinformation, or misleading claims.' },
  { title: 'Keep It Safe', icon: 'shield-outline', content: 'Do not share content that promotes violence, self-harm, or illegal activities.' },
  { title: 'Protect Privacy', icon: 'lock-closed-outline', content: 'Do not share private information about others without their consent.' },
  { title: 'Original Content', icon: 'create-outline', content: 'Respect intellectual property. Only share content you have the right to post.' },
  { title: 'No Spam', icon: 'close-circle-outline', content: 'Avoid repetitive posts, fake engagement, or misleading links.' },
];

export const GuidelinesScreen = () => {
  const navigation = useNavigation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Community Guidelines</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: 20, lineHeight: 20 }}>
          Our community guidelines help keep LifeShare a safe and welcoming place for everyone. Violating these guidelines may result in content removal or account suspension.
        </Text>
        
        {GUIDELINES.map((item, index) => (
          <TouchableOpacity 
            key={index}
            style={styles.guidelineItem}
            onPress={() => setExpandedId(expandedId === item.title ? null : item.title)}
            activeOpacity={0.7}
          >
            <View style={styles.guidelineHeader}>
              <View style={styles.guidelineIconCircle}>
                <Ionicons name={item.icon as any} size={20} color={colors.primary} />
              </View>
              <Text style={styles.guidelineTitle}>{item.title}</Text>
              <Ionicons 
                name={expandedId === item.title ? 'chevron-up' : 'chevron-down'} 
                size={20} 
                color={colors.textMuted} 
              />
            </View>
            {expandedId === item.title && (
              <Text style={styles.guidelineContent}>{item.content}</Text>
            )}
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.reportButton}>
          <Ionicons name="flag-outline" size={20} color="white" />
          <Text style={styles.reportButtonText}>Report a Violation</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
  },
  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: colors.text,
    fontSize: 16
  },
  sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12
  },
  // Friends
  friendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight
  },
  friendAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: 12
  },
  friendName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text
  },
  friendUsername: {
      fontSize: 14,
      color: colors.textMuted
  },
  followButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 20
  },
  followButtonText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 14
  },
  // Orders
  orderCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.borderLight
  },
  orderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
  },
  orderId: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text
  },
  orderStatus: {
      fontSize: 14,
      fontWeight: '600'
  },
  orderDate: {
      fontSize: 14,
      color: colors.textMuted,
      marginTop: 4
  },
  orderDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 12
  },
  orderText: {
      fontSize: 14,
      color: colors.text
  },
  orderTotal: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text
  },
  // Scan
  cameraPlaceholder: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center'
  },
  scanFrame: {
      width: 250,
      height: 250,
      justifyContent: 'center',
      alignItems: 'center'
  },
  corner: {
      position: 'absolute',
      width: 40,
      height: 40,
      borderColor: 'white'
  },
  // FAQ
  faqItem: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12
  },
  faqQuestion: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8
  },
  faqAnswer: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20
  },
  contactButton: {
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderRadius: 30,
      marginTop: 20
  },
    contactButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8
    },
    draftItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 12,
      marginBottom: 12,
    },
    draftThumbnail: {
      width: 60,
      height: 80,
      borderRadius: 8,
      marginRight: 12,
    },
    draftInfo: {
      flex: 1,
    },
    draftCaption: {
      fontSize: 15,
      fontWeight: '500',
      color: colors.text,
      marginBottom: 4,
    },
    draftTime: {
      fontSize: 12,
      color: colors.textMuted,
    },
    commentItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 12,
      marginBottom: 12,
    },
    commentPostImage: {
      width: 50,
      height: 50,
      borderRadius: 8,
      marginRight: 12,
    },
    commentInfo: {
      flex: 1,
    },
    commentText: {
      fontSize: 14,
      color: colors.text,
      marginBottom: 4,
    },
    commentMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    commentMetaText: {
      fontSize: 12,
      color: colors.textMuted,
    },
    tabBar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.card,
    },
    tab: {
      flex: 1,
      paddingVertical: 14,
      alignItems: 'center',
    },
    tabActive: {
      borderBottomWidth: 2,
      borderBottomColor: colors.primary,
    },
    tabText: {
      fontSize: 15,
      color: colors.textMuted,
      fontWeight: '500',
    },
    tabTextActive: {
      color: colors.primary,
      fontWeight: '600',
    },
    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      padding: 12,
      borderRadius: 12,
      marginBottom: 10,
    },
    historyImage: {
      width: 50,
      height: 50,
      borderRadius: 8,
      marginRight: 12,
    },
    historyInfo: {
      flex: 1,
    },
    historyTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: colors.text,
    },
    historyAuthor: {
      fontSize: 13,
      color: colors.textMuted,
    },
    historyTime: {
      fontSize: 12,
      color: colors.textMuted,
    },
    searchHistoryItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    searchQuery: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      marginLeft: 12,
    },
    guidelineItem: {
      backgroundColor: colors.card,
      borderRadius: 12,
      marginBottom: 12,
      overflow: 'hidden',
    },
    guidelineHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
    },
    guidelineIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    guidelineTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    guidelineContent: {
      fontSize: 14,
      color: colors.textMuted,
      lineHeight: 20,
      paddingHorizontal: 16,
      paddingBottom: 16,
      paddingTop: 0,
    },
    reportButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 30,
      marginTop: 16,
    },
    reportButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 8,
    },
});
