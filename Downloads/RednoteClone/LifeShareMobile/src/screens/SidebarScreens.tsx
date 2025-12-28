import React from 'react';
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

// Placeholders for removed menu items (still in navigator)
export const DraftsScreen = () => <PlaceholderScreen title="Drafts" />;
export const CommentsScreen = () => <PlaceholderScreen title="My Comments" />;
export const HistoryScreen = () => <PlaceholderScreen title="History" />;
export const GuidelinesScreen = () => <PlaceholderScreen title="Community Guidelines" />;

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
});
