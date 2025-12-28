import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

const mockComments = [
  { id: '1', user: { username: 'user1', avatar: 'https://picsum.photos/50/50?random=190' }, text: 'Amazing video! 🔥', likes: 234, time: '2h' },
  { id: '2', user: { username: 'user2', avatar: 'https://picsum.photos/50/50?random=191' }, text: 'This is so cool!', likes: 89, time: '1h' },
  { id: '3', user: { username: 'user3', avatar: 'https://picsum.photos/50/50?random=192' }, text: 'How did you do that?', likes: 45, time: '30m' },
];

export default function VideoDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const video = route.params?.video || {
    title: 'Amazing Video',
    user: { username: 'creator', avatar: 'https://picsum.photos/50/50?random=200' },
    views: '125K',
    likes: '12.5K',
    comments: '234',
  };

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Video Player */}
        <TouchableOpacity
          style={styles.videoContainer}
          onPress={() => setIsPlaying(!isPlaying)}
          activeOpacity={0.9}
        >
          <LinearGradient colors={['#667eea', '#764ba2']} style={styles.videoPlaceholder}>
            <Ionicons
              name={isPlaying ? 'pause-circle' : 'play-circle'}
              size={80}
              color="rgba(255,255,255,0.8)"
            />
          </LinearGradient>
          <View style={styles.videoOverlay}>
            <Text style={styles.viewCount}>{video.views} views</Text>
          </View>
        </TouchableOpacity>

        {/* Video Info */}
        <View style={styles.infoSection}>
          <Text style={styles.title}>{video.title}</Text>
          
          <View style={styles.userRow}>
            <TouchableOpacity
              style={styles.userInfo}
              onPress={() => navigation.navigate('UserProfile', { user: video.user })}
            >
              <Image source={{ uri: video.user.avatar }} style={styles.avatar} />
              <View>
                <Text style={styles.username}>{video.user.username}</Text>
                <Text style={styles.followers}>12.5K followers</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.followButton}>
              <Text style={styles.followButtonText}>Follow</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionButton} onPress={() => setLiked(!liked)}>
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={24}
                color={liked ? colors.like : colors.text}
              />
              <Text style={styles.actionText}>{video.likes}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="chatbubble-outline" size={22} color={colors.text} />
              <Text style={styles.actionText}>{video.comments}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="paper-plane-outline" size={22} color={colors.text} />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => setSaved(!saved)}>
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={colors.text}
              />
              <Text style={styles.actionText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Comments */}
        <View style={styles.commentsSection}>
          <Text style={styles.sectionTitle}>Comments ({video.comments})</Text>
          {mockComments.map((item) => (
            <View key={item.id} style={styles.commentItem}>
              <Image source={{ uri: item.user.avatar }} style={styles.commentAvatar} />
              <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentUsername}>{item.user.username}</Text>
                  <Text style={styles.commentTime}>{item.time}</Text>
                </View>
                <Text style={styles.commentText}>{item.text}</Text>
                <View style={styles.commentActions}>
                  <TouchableOpacity style={styles.commentAction}>
                    <Ionicons name="heart-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.commentActionText}>{item.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.commentAction}>
                    <Text style={styles.commentActionText}>Reply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.commentInputContainer}>
        <Image
          source={{ uri: 'https://picsum.photos/50/50?random=100' }}
          style={styles.inputAvatar}
        />
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment..."
          placeholderTextColor={colors.textMuted}
          value={comment}
          onChangeText={setComment}
        />
        <TouchableOpacity disabled={!comment}>
          <Text style={[styles.postText, !comment && styles.postTextDisabled]}>Post</Text>
        </TouchableOpacity>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
  },
  videoContainer: {
    width: width,
    height: width * 0.6,
    backgroundColor: 'black',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  viewCount: {
    color: colors.white,
    fontSize: 12,
  },
  infoSection: {
    padding: 16,
    backgroundColor: colors.card,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  username: {
    fontWeight: '600',
    color: colors.text,
  },
  followers: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  followButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  followButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  commentsSection: {
    padding: 16,
    backgroundColor: colors.card,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentUsername: {
    fontWeight: '600',
    color: colors.text,
    fontSize: 13,
  },
  commentTime: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 8,
  },
  commentText: {
    color: colors.text,
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  commentActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  commentActionText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 4,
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
});
