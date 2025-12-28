import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Animated,
  Modal,
  ScrollView,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Volume2,
  VolumeX,
  Users,
  MapPin,
} from 'lucide-react-native';
import { colors } from '../theme/colors';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const MEDIA_HEIGHT = width * 1.2;

interface TaggedUser {
  id: string;
  username: string;
  x: number;
  y: number;
}

interface MediaItem {
  type: 'image' | 'video';
  url: string;
}

interface FeedPostProps {
  post: {
    id: string;
    user: { id: string; username: string; avatar: string; isVerified?: boolean };
    media: MediaItem[];
    caption: string;
    location?: string;
    taggedUsers?: TaggedUser[];
    likesCount: number;
    commentsCount: number;
    isLiked?: boolean;
    isSaved?: boolean;
    createdAt: string;
  };
  onLike?: (id: string) => void;
  onComment?: (id: string) => void;
  onShare?: (id: string) => void;
  onSave?: (id: string) => void;
  onMore?: (id: string) => void;
  onUserPress?: (userId: string) => void;
  onTaggedUserPress?: (userId: string) => void;
}

export default function FeedPost({ post, onLike, onComment, onShare, onSave, onMore, onUserPress, onTaggedUserPress }: FeedPostProps) {
  const navigation = useNavigation<any>();
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [showTaggedUsers, setShowTaggedUsers] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showTaggedModal, setShowTaggedModal] = useState(false);
  
  const lastTap = useRef<number>(0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const heartScale = useRef(new Animated.Value(0)).current;
  const heartOpacity = useRef(new Animated.Value(0)).current;
  const likeScale = useRef(new Animated.Value(1)).current;

  const hasMultipleMedia = post.media.length > 1;
  const hasTaggedUsers = post.taggedUsers && post.taggedUsers.length > 0;

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (!isLiked) {
        setIsLiked(true);
        onLike?.(post.id);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        triggerHeartAnimation();
      }
    }
    lastTap.current = now;
  };

  const triggerHeartAnimation = () => {
    setShowHeartAnimation(true);
    heartScale.setValue(0);
    heartOpacity.setValue(1);
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1, friction: 3, tension: 150, useNativeDriver: true }),
      Animated.delay(200),
      Animated.timing(heartOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowHeartAnimation(false));
  };

  const handleLike = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(likeScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.timing(likeScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    setIsLiked(!isLiked);
    onLike?.(post.id);
  };

  const handleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsSaved(!isSaved);
    onSave?.(post.id);
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) setCurrentMediaIndex(viewableItems[0].index);
  }, []);

  const renderMediaItem = ({ item, index }: { item: MediaItem; index: number }) => {
    if (item.type === 'video') {
      return (
        <TouchableOpacity activeOpacity={1} onPress={handleDoubleTap} style={styles.mediaContainer}>
          <Video source={{ uri: item.url }} style={styles.media} resizeMode={ResizeMode.COVER} shouldPlay={index === currentMediaIndex} isLooping isMuted={isMuted} />
          <TouchableOpacity style={styles.muteButton} onPress={() => setIsMuted(!isMuted)}>
            {isMuted ? <VolumeX size={16} color="white" /> : <Volume2 size={16} color="white" />}
          </TouchableOpacity>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity activeOpacity={1} onPress={handleDoubleTap} onLongPress={() => hasTaggedUsers && setShowTaggedUsers(!showTaggedUsers)} style={styles.mediaContainer}>
        <Image source={{ uri: item.url }} style={styles.media} />
        {showTaggedUsers && post.taggedUsers?.map((tagged) => (
          <TouchableOpacity key={tagged.id} style={[styles.tagIndicator, { left: `${tagged.x}%`, top: `${tagged.y}%` }]} onPress={() => onTaggedUserPress?.(tagged.id)}>
            <Text style={styles.tagText}>@{tagged.username}</Text>
          </TouchableOpacity>
        ))}
      </TouchableOpacity>
    );
  };

  const renderCaption = () => {
    const parts = post.caption.split(/(@\w+|#\w+)/g);
    return (
      <Text style={styles.caption}>
        <Text style={styles.captionUsername} onPress={() => onUserPress?.(post.user.id)}>{post.user.username}</Text>{' '}
        {parts.map((part, i) => {
          if (part.startsWith('@')) return <Text key={i} style={styles.mention} onPress={() => navigation.navigate('UserProfile', { username: part.slice(1) })}>{part}</Text>;
          if (part.startsWith('#')) return <Text key={i} style={styles.hashtag} onPress={() => navigation.navigate('Search', { query: part })}>{part}</Text>;
          return part;
        })}
      </Text>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.userInfo} onPress={() => onUserPress?.(post.user.id)}>
          <Image source={{ uri: post.user.avatar }} style={styles.avatar} />
          <View>
            <View style={styles.usernameRow}>
              <Text style={styles.username}>{post.user.username}</Text>
              {post.user.isVerified && <View style={styles.verifiedBadge}><Text style={styles.verifiedText}>✓</Text></View>}
            </View>
            {post.location && <View style={styles.locationRow}><MapPin size={10} color={colors.textMuted} /><Text style={styles.location}>{post.location}</Text></View>}
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onMore?.(post.id)}><MoreHorizontal size={24} color={colors.text} /></TouchableOpacity>
      </View>

      <View style={styles.mediaWrapper}>
        <FlatList data={post.media} renderItem={renderMediaItem} keyExtractor={(_, i) => i.toString()} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onViewableItemsChanged={onViewableItemsChanged} viewabilityConfig={{ itemVisiblePercentThreshold: 50 }} />
        {showHeartAnimation && <Animated.View style={[styles.heartAnimation, { transform: [{ scale: heartScale }], opacity: heartOpacity }]}><Heart size={80} color="white" fill="white" /></Animated.View>}
        {hasMultipleMedia && <View style={styles.dotsContainer}>{post.media.map((_, i) => <View key={i} style={[styles.dot, i === currentMediaIndex && styles.dotActive]} />)}</View>}
        {hasTaggedUsers && <TouchableOpacity style={styles.taggedIcon} onPress={() => setShowTaggedModal(true)}><Users size={16} color="white" /></TouchableOpacity>}
        {hasMultipleMedia && <View style={styles.carouselIndicator}><Text style={styles.carouselIndicatorText}>{currentMediaIndex + 1}/{post.media.length}</Text></View>}
      </View>

      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <Animated.View style={{ transform: [{ scale: likeScale }] }}><TouchableOpacity onPress={handleLike} style={styles.actionButton}><Heart size={26} color={isLiked ? '#ff3b5c' : colors.text} fill={isLiked ? '#ff3b5c' : 'transparent'} /></TouchableOpacity></Animated.View>
          <TouchableOpacity onPress={() => onComment?.(post.id)} style={styles.actionButton}><MessageCircle size={26} color={colors.text} /></TouchableOpacity>
          <TouchableOpacity onPress={() => onShare?.(post.id)} style={styles.actionButton}><Send size={24} color={colors.text} /></TouchableOpacity>
        </View>
        {hasMultipleMedia && <View style={styles.centerDots}>{post.media.map((_, i) => <View key={i} style={[styles.smallDot, i === currentMediaIndex && styles.smallDotActive]} />)}</View>}
        <TouchableOpacity onPress={handleSave}><Bookmark size={26} color={colors.text} fill={isSaved ? colors.text : 'transparent'} /></TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.likesContainer}><Text style={styles.likesText}>{post.likesCount.toLocaleString()} likes</Text></TouchableOpacity>
      <View style={styles.captionContainer}>{renderCaption()}</View>
      {post.commentsCount > 0 && <TouchableOpacity onPress={() => onComment?.(post.id)}><Text style={styles.viewComments}>View all {post.commentsCount} comments</Text></TouchableOpacity>}
      <Text style={styles.timestamp}>{post.createdAt}</Text>

      <Modal visible={showTaggedModal} transparent animationType="slide" onRequestClose={() => setShowTaggedModal(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowTaggedModal(false)}>
          <View style={styles.taggedModal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>In this post</Text>
            <ScrollView>
              {post.taggedUsers?.map((user) => (
                <TouchableOpacity key={user.id} style={styles.taggedUserRow} onPress={() => { setShowTaggedModal(false); onTaggedUserPress?.(user.id); }}>
                  <View style={styles.taggedUserAvatar}><Text style={styles.taggedUserInitial}>{user.username[0].toUpperCase()}</Text></View>
                  <Text style={styles.taggedUsername}>@{user.username}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.card, marginBottom: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  usernameRow: { flexDirection: 'row', alignItems: 'center' },
  username: { fontWeight: '600', fontSize: 14, color: colors.text },
  verifiedBadge: { backgroundColor: colors.primary, width: 14, height: 14, borderRadius: 7, justifyContent: 'center', alignItems: 'center', marginLeft: 4 },
  verifiedText: { color: 'white', fontSize: 8, fontWeight: 'bold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  location: { fontSize: 11, color: colors.textMuted, marginLeft: 2 },
  mediaWrapper: { width, height: MEDIA_HEIGHT, backgroundColor: '#000' },
  mediaContainer: { width, height: MEDIA_HEIGHT },
  media: { width: '100%', height: '100%' },
  muteButton: { position: 'absolute', bottom: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.6)', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  tagIndicator: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagText: { color: 'white', fontSize: 12, fontWeight: '500' },
  heartAnimation: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  dotsContainer: { position: 'absolute', bottom: 16, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)', marginHorizontal: 2 },
  dotActive: { backgroundColor: 'white' },
  taggedIcon: { position: 'absolute', bottom: 16, left: 16, backgroundColor: 'rgba(0,0,0,0.6)', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  carouselIndicator: { position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  carouselIndicatorText: { color: 'white', fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  leftActions: { flexDirection: 'row', alignItems: 'center' },
  actionButton: { marginRight: 16 },
  centerDots: { flexDirection: 'row', alignItems: 'center' },
  smallDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border, marginHorizontal: 2 },
  smallDotActive: { backgroundColor: colors.primary },
  likesContainer: { paddingHorizontal: 12 },
  likesText: { fontWeight: '600', fontSize: 14, color: colors.text },
  captionContainer: { paddingHorizontal: 12, paddingTop: 6 },
  caption: { fontSize: 14, color: colors.text, lineHeight: 20 },
  captionUsername: { fontWeight: '600' },
  mention: { color: colors.primary, fontWeight: '500' },
  hashtag: { color: colors.primary },
  viewComments: { color: colors.textMuted, fontSize: 14, paddingHorizontal: 12, paddingTop: 6 },
  timestamp: { color: colors.textMuted, fontSize: 11, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 12, textTransform: 'uppercase' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  taggedModal: { backgroundColor: colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '50%', padding: 20 },
  modalHandle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 },
  taggedUserRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  taggedUserAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center' },
  taggedUserInitial: { fontSize: 18, fontWeight: '600', color: colors.text },
  taggedUsername: { fontSize: 15, fontWeight: '500', color: colors.text },
});
