import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

import { Story } from '../types';

const { width, height } = Dimensions.get('window');

// Fallback if no stories passed
const MOCK_STORIES: any[] = [
  {
    id: '1', username: 'sarah_creates', avatar: 'https://i.pravatar.cc/150?u=1',
    items: [{ id: 's1', type: 'image', uri: 'https://picsum.photos/400/800?random=1', timestamp: '2h ago' }]
  },
  {
    id: '2', username: 'travel_mike', avatar: 'https://i.pravatar.cc/150?u=2',
    items: [{ id: 's2', type: 'image', uri: 'https://picsum.photos/400/800?random=2', timestamp: '4h ago' }]
  }
];

export default function StoriesScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  
  // Data from navigation
  const initialIndex = route.params?.storyIndex || 0;
  const rawStories: Story[] = route.params?.stories || [];
  
  // Convert backend "Story" (which is single item per user in this simple app) 
  // into the internal structure (User -> Items[])
  // In a real app, you might group by user. Here we just map 1:1 for simplicity if not grouped.
  const stories = React.useMemo(() => {
    if (rawStories.length > 0) {
      return rawStories.map(s => ({
        id: s.id,
        username: s.user.username,
        avatar: s.user.avatar || 'https://via.placeholder.com/50',
        items: [{
           id: s.id,
           type: 'image',
           uri: s.imageUrl,
           timestamp: 'Just now' // You'd calc this from s.createdAt
        }]
      }));
    }
    return MOCK_STORIES;
  }, [rawStories]);

  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialIndex);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Safe access
  const currentStory = stories[currentStoryIndex];
  const currentItem = currentStory?.items[currentItemIndex];

  // Reset if index is out of bounds
  useEffect(() => {
     if (!currentStory) {
         if (stories.length > 0) setCurrentStoryIndex(0);
         else navigation.goBack();
     }
  }, [currentStory, stories, navigation]);

  useEffect(() => {
    if (isPaused || !currentItem) return;

    progressAnim.setValue(0);
    const animation = Animated.timing(progressAnim, {
      toValue: 1,
      duration: 5000,
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished) goToNextItem();
    });

    return () => animation.stop();
  }, [currentStoryIndex, currentItemIndex, isPaused, currentItem]);

  const goToNextItem = () => {
    if (!currentStory) return;
    
    if (currentItemIndex < currentStory.items.length - 1) {
      setCurrentItemIndex((prev: number) => prev + 1);
    } else if (currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex((prev: number) => prev + 1);
      setCurrentItemIndex(0);
    } else {
      navigation.goBack();
    }
  };

  const goToPrevItem = () => {
    if (currentItemIndex > 0) {
      setCurrentItemIndex((prev: number) => prev - 1);
    } else if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev: number) => prev - 1);
      const prevStory = stories[currentStoryIndex - 1];
      setCurrentItemIndex(prevStory.items.length - 1);
    }
  };


  const handleTap = (x: number) => {
    if (x < width / 3) {
      goToPrevItem();
    } else if (x > (width * 2) / 3) {
      goToNextItem();
    } else {
      setIsPaused(!isPaused);
    }
  };

  if (!currentStory || !currentItem) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={1}
        style={StyleSheet.absoluteFill}
        onPress={(e) => handleTap(e.nativeEvent.locationX)}
      >
        <Image 
          source={{ uri: currentItem.uri }} 
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.8)']}
          style={StyleSheet.absoluteFill}
        />
      </TouchableOpacity>

      {/* Progress Bars */}
      <View style={styles.progressContainer}>
        {currentStory.items.map((item: any, idx: number) => (
          <View key={item.id} style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: idx < currentItemIndex ? '100%' :
                    idx === currentItemIndex ? progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }) : '0%'
                }
              ]}
            />
          </View>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatarContainer}>
             <Image source={{ uri: currentStory.avatar }} style={styles.avatarImage} />
          </View>
          <View>
            <Text style={styles.username}>{currentStory.username}</Text>
            <Text style={styles.timestamp}>{currentItem.timestamp}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setIsPaused(!isPaused)} style={styles.iconBtn}>
            <Ionicons name={isPaused ? 'play' : 'pause'} size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Story Thumbnails */}
      <View style={styles.thumbnails}>
        {stories.map((story, idx) => (
          <TouchableOpacity
            key={story.id}
            onPress={() => {
              setCurrentStoryIndex(idx);
              setCurrentItemIndex(0);
            }}
            style={[
              styles.thumbnail,
              idx === currentStoryIndex && styles.thumbnailActive
            ]}
          >
             <Image source={{ uri: story.avatar }} style={styles.thumbnailImage} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Reply Bar */}
      <View style={styles.replyBar}>
        <TextInput
          style={styles.replyInput}
          placeholder="Send a reply..."
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={replyText}
          onChangeText={setReplyText}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        />
        <TouchableOpacity style={styles.replyBtn}>
          <Ionicons name="heart-outline" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.replyBtn}>
          <Ionicons name="send" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 150,
    opacity: 0.5,
  },
  progressContainer: {
    position: 'absolute',
    top: 50,
    left: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
  },
  progressBar: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
  },
  header: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  username: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  timestamp: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
  },
  thumbnails: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  thumbnail: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailActive: {
    borderWidth: 2,
    borderColor: 'white',
    transform: [{ scale: 1.1 }],
  },
  thumbnailText: {
    fontSize: 16,
  },
  replyBar: {
    position: 'absolute',
    bottom: 30,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  replyInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 14,
  },
  replyBtn: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
});
