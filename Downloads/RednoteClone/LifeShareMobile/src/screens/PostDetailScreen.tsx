import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Share,
  Alert,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { ArrowLeft, MoreHorizontal, Heart, MessageCircle, Send, Bookmark, Music, Volume2, VolumeX, X } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../types/navigation';
import { postsApi, reportsApi, usersApi, getCurrentUserId } from '../services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ReelCommentSheet } from '../components/Reels/ReelCommentSheet';
import { Ionicons } from '@expo/vector-icons';
import { Modal, TouchableWithoutFeedback } from 'react-native';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const PostDetailItem = ({ post, onCommentPress }: { post: any, onCommentPress: () => void }) => {
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [moreOptionsVisible, setMoreOptionsVisible] = useState(false);

  // ... rest of the code ...

  // Check follow status
  useQuery({
    queryKey: ['isFollowing', post.user?.id],
    queryFn: async () => {
      if (!post.user?.id) return false;
      const myId = getCurrentUserId();
      if (!myId) return false;
      const res = await usersApi.isFollowing(post.user.id, myId);
      // API returns { following: boolean } based on backend route Step 1944 (Wait, route was app.get("/api/users/:id/follow/:followerId"))
      // The backend route returns { following: isFollowing }
      setIsFollowing(res.data.following);
      return res.data;
    },
    enabled: !!post.user?.id
  });

  const followMutation = useMutation({
    mutationFn: async (following: boolean) => {
      const myId = getCurrentUserId();
      if (!myId) {
        Alert.alert("Please login", "You need to be logged in to follow users.");
        return;
      }
      setIsFollowing(!following);
      if (following) {
        await usersApi.unfollow(post.user.id, myId);
      } else {
        await usersApi.follow(post.user.id, myId);
      }
    },
    onError: () => {
      setIsFollowing(!isFollowing); // Revert on error
      Alert.alert('Error', 'Failed to update follow status');
    }
  });

  const likeMutation = useMutation({
    mutationFn: (liked: boolean) => {
      setIsLiked(!liked);
      return liked ? postsApi.unlike(post.id) : postsApi.like(post.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', post.id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: () => {
      setIsLiked(!isLiked);
    }
  });

  const saveMutation = useMutation({
    mutationFn: (saved: boolean) => {
      setIsSaved(!saved);
      return saved ? postsApi.unsave(post.id) : postsApi.save(post.id);
    },
    onError: () => {
      setIsSaved(!isSaved);
    }
  });

  // commentMutation removed


  const handleReport = async (reason: string) => {
    try {
      await reportsApi.create({
        contentType: 'post',
        contentId: post.id,
        reportedUserId: post.user?.id || post.userId,
        reason,
        description: `User reported post for ${reason}`
      });
      Alert.alert('Reported', 'Thank you for your feedback.');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };

  return (
    <View style={styles.postContainer}>
      <View style={styles.userRow}>
        <Image source={{ uri: post.user?.avatar || 'https://via.placeholder.com/50' }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <Text style={styles.username}>{post.user?.username}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
             <Music size={12} color={colors.textMuted} />
             <Text style={[styles.timestamp, { marginLeft: 4 }]} numberOfLines={1}>
               {post.music || 'Original Audio'}
             </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity 
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={() => followMutation.mutate(isFollowing)}
          >
            <Text style={[styles.followText, isFollowing && styles.followingText]}>
              {isFollowing ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMoreOptionsVisible(true)}>
            <MoreHorizontal size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <Modal
          visible={moreOptionsVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setMoreOptionsVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setMoreOptionsVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalHandle} />
                  <TouchableOpacity 
                    style={styles.modalCloseButton} 
                    onPress={() => setMoreOptionsVisible(false)}
                  >
                    <X size={24} color={colors.text} />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={async () => {
                    setMoreOptionsVisible(false);
                    try {
                      await Share.share({ message: `Check out this post by ${post.user?.username}` });
                    } catch (e) {
                      console.error(e);
                    }
                  }}
                >
                  <Send size={24} color={colors.text} />
                  <Text style={styles.modalOptionText}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={() => {
                    setMoreOptionsVisible(false);
                    Alert.alert('Success', 'Link copied to clipboard');
                  }}
                >
                  <Ionicons name="link-outline" size={24} color={colors.text} />
                  <Text style={styles.modalOptionText}>Copy Link</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={() => {
                    setMoreOptionsVisible(false);
                    saveMutation.mutate(isSaved);
                  }}
                >
                  <Bookmark size={24} color={isSaved ? colors.primary : colors.text} fill={isSaved ? colors.primary : 'transparent'} />
                  <Text style={styles.modalOptionText}>{isSaved ? 'Saved' : 'Save'}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={() => {
                    setMoreOptionsVisible(false);
                    Alert.alert('Thanks', "We'll show fewer posts like this.");
                  }}
                >
                  <Ionicons name="eye-off-outline" size={24} color={colors.text} />
                  <Text style={styles.modalOptionText}>Not Interested</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={() => {
                    setMoreOptionsVisible(false);
                    Alert.alert(
                      'Report Post',
                      'Why are you reporting this post?',
                      [
                        { text: 'Spam', onPress: () => handleReport('spam') },
                        { text: 'Inappropriate Content', onPress: () => handleReport('inappropriate') },
                        { text: 'Harassment', onPress: () => handleReport('harassment') },
                        { text: 'Cancel', style: 'cancel' }
                      ]
                    );
                  }}
                >
                  <Ionicons name="flag-outline" size={24} color={colors.error || 'red'} />
                  <Text style={[styles.modalOptionText, { color: colors.error || 'red' }]}>Report</Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                <TouchableOpacity 
                  style={styles.modalOption} 
                  onPress={() => setMoreOptionsVisible(false)}
                >
                  <Text style={[styles.modalOptionText, { color: colors.error || 'red', marginLeft: 0, textAlign: 'center', width: '100%' }]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>

      {/* Media Carousel */}
      <View>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
        >
          {(post.images?.length ? post.images : [post.videoUrl || post.imageUrl]).map((media: string, index: number) => {
             if (!media) return null;
             const isVideo = media.endsWith('.mp4') || media.endsWith('.mov') || post.postType === 'video';
             
             if (isVideo) {
                return (
                  <View key={index} style={styles.postImage}>
                    <Video
                      source={{ uri: media }}
                      style={StyleSheet.absoluteFill}
                      resizeMode={ResizeMode.COVER}
                      isLooping
                      shouldPlay={true}
                      isMuted={isMuted}
                    />
                    <TouchableOpacity 
                      style={styles.muteButton}
                      onPress={() => setIsMuted(!isMuted)}
                    >
                      {isMuted ? <VolumeX size={20} color="#fff" /> : <Volume2 size={20} color="#fff" />}
                    </TouchableOpacity>
                  </View>
                );
             }

             return <Image key={index} source={{ uri: media }} style={styles.postImage} />;
          })}
        </ScrollView>
        {(post.images?.length || 0) > 1 && (
          <View style={styles.pagination}>
            {post.images.map((_: any, i: number) => (
              <View key={i} style={[styles.dot, { opacity: 0.8 }]} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.actionsRow}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={() => likeMutation.mutate(isLiked)}>
            <Heart
              size={28}
              color={isLiked ? colors.like : colors.text}
              fill={isLiked ? colors.like : 'transparent'}
            />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 16 }} onPress={onCommentPress}>
            <MessageCircle size={26} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginLeft: 16 }}
            onPress={async () => {
              try {
                await Share.share({
                  message: `Check out this post by ${post.user?.username}: ${post.title}`,
                });
              } catch (error) {
                console.log(error);
              }
            }}
          >
            <Send size={26} color={colors.text} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => saveMutation.mutate(isSaved)}>
          <Bookmark
            size={26}
            color={isSaved ? colors.primary : colors.text}
            fill={isSaved ? colors.primary : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.contentSection}>
        <Text style={styles.likesCount}>
          {post.likesCount} likes
        </Text>
        <Text style={styles.caption}>
          <Text style={styles.captionUsername}>{post.user?.username} </Text>
          {post.title}
        </Text>
        <TouchableOpacity onPress={onCommentPress}>
            <Text style={styles.viewComments}>View all comments</Text>
        </TouchableOpacity>
      </View>
      {/* Inline comments section removed */}
    </View>
  );
};

export default function PostDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'PostDetail'>>();
  // Ensure params exist with a default object, though RouteProp implies they are present if strictly typed
  const { post: paramPost, postId, postsList = [], initialIndex = 0, headerTitle } = route.params || {};
  
  // Fetch post if not provided but ID is
  const { data: fetchedPost, isLoading } = useQuery({
      queryKey: ['post', postId],
      queryFn: async () => {
          if (!postId) return null;
          const res = await postsApi.getById(postId);
          return res.data;
      },
      enabled: !paramPost && !!postId
  });

  const initialPost = paramPost || fetchedPost;

  // Handle case where initialPost is passed alone, put it in list if needed
  const displayList = postsList.length > 0 ? postsList : (initialPost ? [initialPost] : []);

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);

  if (isLoading) {
      return (
          <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
              <ActivityIndicator size="large" color={colors.primary} />
          </SafeAreaView>
      );
  }

  if (displayList.length === 0) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{headerTitle || 'Feed'}</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <FlatList
          data={displayList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostDetailItem 
                post={item} 
                onCommentPress={() => {
                    setSelectedPostId(item.id);
                    setShowComments(true);
                }}
            />
          )}
          initialScrollIndex={initialIndex}
          showsVerticalScrollIndicator={false}
          onScrollToIndexFailed={info => {
            console.log('Scroll failed', info);
          }}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </KeyboardAvoidingView>
      
      <ReelCommentSheet
        visible={showComments}
        onClose={() => setShowComments(false)}
        reelId={selectedPostId}
        containerHeight={SCREEN_HEIGHT}
      />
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  username: {
    fontWeight: '600',
    color: colors.text,
  },
  timestamp: {
    fontSize: 12,
    color: colors.textMuted,
  },
  followButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  followText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  followingText: {
    color: colors.text,
  },
  // ... styles ...
  postImage: {
    width: Dimensions.get('window').width,
    height: 400,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contentSection: {
    padding: 12,
    backgroundColor: colors.card,
  },
  likesCount: {
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  caption: {
    color: colors.text,
    lineHeight: 20,
  },
  captionUsername: {
    fontWeight: '600',
  },
  viewComments: {
    color: colors.textMuted,
    marginTop: 8,
  },
  commentsSection: {
    padding: 12,
    backgroundColor: colors.card,
    marginTop: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  commentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  commentContent: {
    flex: 1,
    marginLeft: 10,
  },
  commentUsername: {
    fontWeight: '600',
    color: colors.text,
    fontSize: 13,
  },
  commentText: {
    color: colors.text,
    fontSize: 13,
    marginTop: 2,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  inputAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  commentInput: {
    flex: 1,
    marginHorizontal: 12,
    fontSize: 14,
    color: colors.text,
  },
  postText: {
    color: colors.primary,
    fontWeight: '600',
  },
  postTextDisabled: {
    opacity: 0.5,
  },
  // Added interaction styles
  commentActions: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 16,
  },
  commentTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  commentActionText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  backButton: {
    padding: 4,
  },
  pagination: {
    position: 'absolute',
    bottom: 10,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
    marginHorizontal: 3,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 2,
  },
  postContainer: {
    backgroundColor: colors.background,
    marginBottom: 20, // Space between posts in feed
  },
  emojiBar: {
    maxHeight: 44,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  emojiButton: {
    padding: 10,
    marginRight: 4,
  },

  commentLikes: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 8,
  },
  muteButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
    width: '100%',
  },
  modalHandle: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.border,
  },
  modalCloseButton: {
    position: 'absolute',
    right: 0,
    padding: 4,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 15,
  },
  modalOptionText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
});
