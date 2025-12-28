import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Dimensions,
  Animated,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { useLiveStream } from '../hooks/useLiveStream';

const { width, height } = Dimensions.get('window');

interface LiveComment {
  id: string;
  user: { username: string; avatar: string };
  text: string;
  isGift?: boolean;
  giftAmount?: number;
}

const gifts = [
  { id: '1', emoji: '🌹', name: 'Rose', price: 10 },
  { id: '2', emoji: '💎', name: 'Diamond', price: 100 },
  { id: '3', emoji: '🚀', name: 'Rocket', price: 500 },
  { id: '4', emoji: '👑', name: 'Crown', price: 1000 },
];

export default function LiveStreamScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const isHost = route.params?.isHost || false;
  const streamId = route.params?.streamId || 'default-stream';
  const streamer = route.params?.streamer || { username: 'streamer', avatar: 'https://picsum.photos/50/50?random=200' };

  // Real-time stream hook
  const {
    chatMessages,
    stats,
    isConnected,
    sendChat,
    sendLike: sendStreamLike,
    sendGift,
  } = useLiveStream(streamId);

  const [message, setMessage] = useState('');
  const [showGifts, setShowGifts] = useState(false);
  const flatListRef = useRef<FlatList<LiveComment>>(null);
  const heartAnim = useRef(new Animated.Value(0)).current;

  const [demoMessages, setDemoMessages] = useState<LiveComment[]>([]);

  useEffect(() => {
    // Only run if real messages are empty (demo mode) or to augment
    const interval = setInterval(() => {
            const names = ['alex', 'sam', 'jordan', 'taylor', 'casey', 'morgan', 'jamie', 'riley'];
            const texts = ['Wow!', 'So cool', 'Love this', 'Hello from NYC', 'Can you show that again?', '🔥', '❤️❤️❤️', 'Amazing!', 'Hi host!'];
            const newItem: LiveComment = {
                id: Date.now().toString() + Math.random(),
                user: { 
                    username: names[Math.floor(Math.random() * names.length)], 
                    avatar: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random()*50)}.jpg`
                },
                text: texts[Math.floor(Math.random() * texts.length)],
                isGift: Math.random() > 0.9,
                giftAmount: 10
            };
            setDemoMessages(prev => [...prev.slice(-20), newItem]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Convert chat messages to LiveComment format
  const realComments: LiveComment[] = chatMessages.map(msg => ({
    id: msg.id,
    user: { username: msg.username, avatar: msg.avatar || '👤' },
    text: msg.message,
    isGift: msg.type === 'gift',
    giftAmount: msg.giftAmount,
  }));

  const comments = [...demoMessages, ...realComments];

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendChat(message);
    setMessage('');
    flatListRef.current?.scrollToEnd();
  };

  const handleSendLike = () => {
    sendStreamLike();
    Animated.sequence([
      Animated.timing(heartAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(heartAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  };

  const handleSendGift = (gift: typeof gifts[0]) => {
    sendGift(gift.emoji, gift.price);
    setShowGifts(false);
  };

  const renderComment = ({ item }: { item: LiveComment }) => (
    <View style={[styles.commentItem, item.isGift && styles.giftComment]}>
      <Text style={styles.commentUsername}>{item.user.username}</Text>
      <Text style={styles.commentText}>
        {item.isGift && '🎁 '}
        {item.text}
        {item.isGift && ` (₹${item.giftAmount})`}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Video Background */}
      <LinearGradient colors={['#1a1a2e', '#16213e']} style={styles.videoBackground}>
        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{isHost ? 'BROADCASTING' : 'LIVE'}</Text>
        </View>
      </LinearGradient>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.streamerInfo}>
          <Image source={{ uri: streamer.avatar }} style={styles.streamerAvatar} />
          <View>
            <Text style={styles.streamerName}>{isHost ? 'You (Host)' : streamer.username}</Text>
            <Text style={styles.viewerCount}>{stats.viewerCount.toLocaleString()} watching</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Comments */}
      <View style={styles.commentsContainer}>
        <FlatList
          ref={flatListRef}
          data={comments}
          renderItem={renderComment}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />
      </View>

      {/* Floating Hearts */}
      <Animated.View
        style={[
          styles.floatingHeart,
          {
            opacity: heartAnim,
            transform: [
              { translateY: heartAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -100] }) },
              { scale: heartAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1.5, 1] }) },
            ],
          },
        ]}
      >
        <Text style={styles.heartEmoji}>❤️</Text>
      </Animated.View>

      {/* Gift Panel */}
      {showGifts && (
        <View style={styles.giftsPanel}>
          <Text style={styles.giftsPanelTitle}>Send a Gift</Text>
          <View style={styles.giftsGrid}>
            {gifts.map((gift) => (
              <TouchableOpacity key={gift.id} style={styles.giftItem} onPress={() => handleSendGift(gift)}>
                <Text style={styles.giftEmoji}>{gift.emoji}</Text>
                <Text style={styles.giftName}>{gift.name}</Text>
                <Text style={styles.giftPrice}>₹{gift.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {isHost ? (
            // Host Controls
            <>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.error }]} onPress={() => navigation.goBack()}>
                    <Ionicons name="stop" size={24} color={colors.white} />
                </TouchableOpacity>
                <View style={{ flex: 1 }} />
                <TouchableOpacity style={styles.actionBtn}>
                     <Ionicons name="camera-reverse-outline" size={24} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                     <Ionicons name="mic-outline" size={24} color={colors.white} />
                </TouchableOpacity>
                 <TouchableOpacity style={styles.actionBtn}>
                     <Ionicons name="videocam-outline" size={24} color={colors.white} />
                </TouchableOpacity>
                 <TouchableOpacity style={styles.actionBtn}>
                    <Ionicons name="share-outline" size={24} color={colors.white} />
                </TouchableOpacity>
            </>
        ) : (
            // Viewer Controls
            <>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Say something..."
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={message}
                    onChangeText={setMessage}
                    onSubmitEditing={handleSendMessage}
                  />
                </View>
                <TouchableOpacity style={styles.actionBtn} onPress={() => setShowGifts(!showGifts)}>
                  <Ionicons name="gift-outline" size={24} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={handleSendLike}>
                  <Ionicons name="heart" size={24} color={colors.like} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                  <Ionicons name="share-outline" size={24} color={colors.white} />
                </TouchableOpacity>
            </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoBackground: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,0,0,0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.white,
    marginRight: 6,
  },
  liveText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 12,
  },
  header: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  streamerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 24,
  },
  streamerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  streamerName: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  viewerCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  closeButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  commentsContainer: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 100,
    maxHeight: 250,
  },
  commentItem: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  giftComment: {
    backgroundColor: 'rgba(255,215,0,0.3)',
  },
  commentUsername: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 13,
    marginRight: 8,
  },
  commentText: {
    color: colors.white,
    fontSize: 13,
    flex: 1,
  },
  floatingHeart: {
    position: 'absolute',
    right: 50,
    bottom: 150,
  },
  heartEmoji: {
    fontSize: 40,
  },
  giftsPanel: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  giftsPanelTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  giftsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  giftItem: {
    alignItems: 'center',
    padding: 12,
  },
  giftEmoji: {
    fontSize: 36,
    marginBottom: 4,
  },
  giftName: {
    color: colors.white,
    fontSize: 12,
  },
  giftPrice: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 30,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 24,
    marginRight: 8,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.white,
    fontSize: 14,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
