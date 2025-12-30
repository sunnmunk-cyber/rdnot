import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Alert,
  FlatList,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Image as ImageIcon,
  Camera,
  X,
  MapPin,
  Users,
  ChevronRight,
  Plus,
  Search,
  Check,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video, ResizeMode } from 'expo-av';
import { colors } from '../theme/colors';
import { postsApi, usersApi } from '../services/api';
import { useNavigation, useRoute } from '@react-navigation/native';
import DuetStitch, { DuetStitchModal } from '../components/DuetStitch';
import GoodsPickerModal from '../components/GoodsPickerModal';
import { ShoppingBag } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface MediaItem {
  uri: string;
  type: 'image' | 'video';
}

interface TaggedUser {
  id: string;
  username: string;
  avatar?: string;
}

export default function CreateScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  // Media state - now supports multiple
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  
  // Post details
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [taggedUsers, setTaggedUsers] = useState<TaggedUser[]>([]);
  const [taggedProduct, setTaggedProduct] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Modals
  const [showTagModal, setShowTagModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showGoodsModal, setShowGoodsModal] = useState(false);
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TaggedUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Remix (Duet/Stitch) state
  const [showDuetStitchModal, setShowDuetStitchModal] = useState(false);
  const [showDuetStitch, setShowDuetStitch] = useState(false);
  const [remixMode, setRemixMode] = useState<'duet' | 'stitch'>('duet');
  const [originalVideoData, setOriginalVideoData] = useState<{
    uri: string;
    user: { username: string; avatar: string };
    caption: string;
  } | null>(null);

  // Mock locations
  const mockLocations = [
    'New York, NY',
    'Los Angeles, CA',
    'San Francisco, CA',
    'Miami, FL',
    'Chicago, IL',
    'Seattle, WA',
    'Austin, TX',
    'Denver, CO',
  ];

  useEffect(() => {
    if (route.params?.mode === 'remix' && route.params?.originalVideoUrl) {
      setOriginalVideoData({
        uri: route.params.originalVideoUrl,
        user: { username: 'creator', avatar: '' },
        caption: '',
      });
      setShowDuetStitchModal(true);
    } else if (route.params?.image) {
      setMediaItems([{ uri: route.params.image, type: 'image' }]);
    } else if (route.params?.video) {
      setMediaItems([{ uri: route.params.video, type: 'video' }]);
    }
  }, [route.params]);

  // Search users for tagging
  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const response = await usersApi.getByUsername(query);
      // Mock multiple results for demo
      setSearchResults([
        { id: '1', username: query, avatar: `https://ui-avatars.com/api/?name=${query}` },
        { id: '2', username: `${query}_official`, avatar: `https://ui-avatars.com/api/?name=${query}` },
        { id: '3', username: `the_${query}`, avatar: `https://ui-avatars.com/api/?name=${query}` },
      ]);
    } catch {
      setSearchResults([]);
    }
    setIsSearching(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (tagSearchQuery) searchUsers(tagSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [tagSearchQuery]);

  // Pick multiple media
  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
      videoMaxDuration: 60,
    });

    if (!result.canceled) {
      const newItems: MediaItem[] = result.assets.map(asset => ({
        uri: asset.uri,
        type: asset.type === 'video' ? 'video' : 'image',
      }));
      setMediaItems(prev => [...prev, ...newItems].slice(0, 10));
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission needed');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });

    if (!result.canceled) {
      const newItem: MediaItem = { uri: result.assets[0].uri, type: 'image' };
      setMediaItems(prev => [...prev, newItem].slice(0, 10));
    }
  };

  const removeMedia = (index: number) => {
    setMediaItems(prev => prev.filter((_, i) => i !== index));
    if (currentMediaIndex >= mediaItems.length - 1) {
      setCurrentMediaIndex(Math.max(0, mediaItems.length - 2));
    }
  };

  const toggleTagUser = (user: TaggedUser) => {
    const exists = taggedUsers.find(u => u.id === user.id);
    if (exists) {
      setTaggedUsers(prev => prev.filter(u => u.id !== user.id));
    } else {
      setTaggedUsers(prev => [...prev, user]);
    }
  };

  const handlePost = async () => {
    if (mediaItems.length === 0) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      
      // Add all media files
      mediaItems.forEach((item, index) => {
        const filename = item.uri.split('/').pop() || `media_${index}.${item.type === 'video' ? 'mp4' : 'jpg'}`;
        let type = item.type === 'video' ? 'video/mp4' : 'image/jpeg';
        if (item.type === 'image') {
          const match = /\.(\w+)$/.exec(filename);
          if (match) type = `image/${match[1]}`;
        }
        formData.append('image', { uri: item.uri, name: filename, type } as any);
      });

      formData.append('title', caption.split('\n')[0] || 'New Post');
      formData.append('description', caption);
      formData.append('postType', mediaItems.some(m => m.type === 'video') ? 'video' : 'image');
      
      if (location) {
        formData.append('location', location);
      }
      
      if (taggedUsers.length > 0) {
        formData.append('taggedUsers', JSON.stringify(taggedUsers.map(u => u.id)));
      }

      if (taggedProduct) {
        formData.append('taggedProductId', taggedProduct.id);
      }

      // Extract hashtags from caption
      const hashtags = caption.match(/#\w+/g) || [];
      hashtags.forEach(tag => formData.append('tags', tag.slice(1)));

      await postsApi.create(formData);

      Alert.alert('Success', 'Post created successfully!');
      resetForm();
      navigation.navigate('Main');
    } catch (error) {
      console.error('Upload failed:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setCaption('');
    setLocation('');
    setTaggedUsers([]);
    setMediaItems([]);
    setCurrentMediaIndex(0);
  };

  const handleDuetStitchSelect = (mode: 'duet' | 'stitch') => {
    setRemixMode(mode);
    setShowDuetStitchModal(false);
    setShowDuetStitch(true);
  };

  const handleDuetStitchClose = () => {
    setShowDuetStitch(false);
    setOriginalVideoData(null);
    navigation.goBack();
  };

  const handleDuetStitchRecord = (uri: string) => {
    setMediaItems([{ uri, type: 'video' }]);
    setShowDuetStitch(false);
  };

  // Show DuetStitch full screen if in remix mode
  if (showDuetStitch && originalVideoData) {
    return (
      <DuetStitch
        originalVideo={originalVideoData}
        mode={remixMode}
        onClose={handleDuetStitchClose}
        onRecord={handleDuetStitchRecord}
      />
    );
  }

  const renderMediaPreview = ({ item, index }: { item: MediaItem; index: number }) => (
    <View style={styles.mediaPreviewItem}>
      {item.type === 'video' ? (
        <Video
          source={{ uri: item.uri }}
          style={styles.mediaPreviewImage}
          resizeMode={ResizeMode.COVER}
          shouldPlay={index === currentMediaIndex}
          isLooping
          isMuted
        />
      ) : (
        <Image source={{ uri: item.uri }} style={styles.mediaPreviewImage} />
      )}
      <TouchableOpacity style={styles.removeMediaBtn} onPress={() => removeMedia(index)}>
        <X size={16} color="white" />
      </TouchableOpacity>
      {item.type === 'video' && (
        <View style={styles.videoIndicator}>
          <Text style={styles.videoIndicatorText}>▶</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Duet/Stitch Selection Modal */}
      <DuetStitchModal
        visible={showDuetStitchModal}
        onClose={() => {
          setShowDuetStitchModal(false);
          navigation.goBack();
        }}
        onSelect={handleDuetStitchSelect}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Post</Text>
        <TouchableOpacity
          style={[styles.postButton, (mediaItems.length === 0 || isUploading) && styles.postButtonDisabled]}
          onPress={handlePost}
          disabled={mediaItems.length === 0 || isUploading}
        >
          <Text style={styles.postButtonText}>{isUploading ? 'Sharing...' : 'Share'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Media Selection */}
        {mediaItems.length === 0 ? (
          <View style={styles.mediaButtons}>
            <TouchableOpacity style={styles.mediaButton} onPress={pickMedia}>
              <ImageIcon size={48} color={colors.primary} />
              <Text style={styles.mediaButtonText}>Select Photos/Videos</Text>
              <Text style={styles.mediaButtonSubtext}>Up to 10 items</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cameraButton} onPress={takePhoto}>
              <Camera size={24} color={colors.primary} />
              <Text style={styles.cameraButtonText}>Take Photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.mediaSection}>
            {/* Main Preview */}
            <View style={styles.mainPreview}>
              {mediaItems[currentMediaIndex]?.type === 'video' ? (
                <Video
                  source={{ uri: mediaItems[currentMediaIndex].uri }}
                  style={styles.mainPreviewMedia}
                  resizeMode={ResizeMode.COVER}
                  shouldPlay
                  isLooping
                  isMuted={false}
                  useNativeControls
                />
              ) : (
                <Image
                  source={{ uri: mediaItems[currentMediaIndex]?.uri }}
                  style={styles.mainPreviewMedia}
                />
              )}
              
              {/* Carousel indicator */}
              {mediaItems.length > 1 && (
                <View style={styles.carouselIndicator}>
                  <Text style={styles.carouselText}>{currentMediaIndex + 1}/{mediaItems.length}</Text>
                </View>
              )}
            </View>

            {/* Thumbnails */}
            <View style={styles.thumbnailSection}>
              <FlatList
                data={mediaItems}
                renderItem={({ item, index }) => (
                  <TouchableOpacity
                    style={[styles.thumbnail, index === currentMediaIndex && styles.thumbnailActive]}
                    onPress={() => setCurrentMediaIndex(index)}
                  >
                    <Image source={{ uri: item.uri }} style={styles.thumbnailImage} />
                    <TouchableOpacity
                      style={styles.thumbnailRemove}
                      onPress={() => removeMedia(index)}
                    >
                      <X size={12} color="white" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                )}
                keyExtractor={(_, i) => i.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                ListFooterComponent={
                  mediaItems.length < 10 ? (
                    <TouchableOpacity style={styles.addMoreBtn} onPress={pickMedia}>
                      <Plus size={24} color={colors.textMuted} />
                    </TouchableOpacity>
                  ) : null
                }
              />
            </View>
          </View>
        )}

        {/* Caption */}
        <View style={styles.captionSection}>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption..."
            placeholderTextColor={colors.textMuted}
            multiline
            value={caption}
            onChangeText={setCaption}
            maxLength={2200}
          />
          <Text style={styles.charCount}>{caption.length}/2,200</Text>
        </View>

        {/* Tag Product */}
        <TouchableOpacity style={styles.optionRow} onPress={() => setShowGoodsModal(true)}>
          <View style={styles.optionLeft}>
            <ShoppingBag size={22} color={colors.text} />
            <Text style={styles.optionText}>Tag Product</Text>
          </View>
          <View style={styles.optionRight}>
            {taggedProduct && <Text style={styles.optionValue}>{taggedProduct.name}</Text>}
            <ChevronRight size={20} color={colors.textMuted} />
          </View>
        </TouchableOpacity>

        {/* Tagged Users Preview */}
        {taggedUsers.length > 0 && (
          <View style={styles.taggedPreview}>
            <Text style={styles.taggedLabel}>Tagged:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {taggedUsers.map(user => (
                <View key={user.id} style={styles.taggedChip}>
                  <Text style={styles.taggedChipText}>@{user.username}</Text>
                  <TouchableOpacity onPress={() => toggleTagUser(user)}>
                    <X size={14} color={colors.text} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* Tag People Modal */}
      <Modal visible={showTagModal} animationType="slide" onRequestClose={() => setShowTagModal(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowTagModal(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Tag People</Text>
            <TouchableOpacity onPress={() => setShowTagModal(false)}>
              <Text style={styles.doneText}>Done</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.searchContainer}>
            <Search size={20} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for people..."
              placeholderTextColor={colors.textMuted}
              value={tagSearchQuery}
              onChangeText={setTagSearchQuery}
              autoFocus
            />
          </View>

          <FlatList
            data={searchResults}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const isSelected = taggedUsers.some(u => u.id === item.id);
              return (
                <TouchableOpacity style={styles.userRow} onPress={() => toggleTagUser(item)}>
                  <Image source={{ uri: item.avatar }} style={styles.userAvatar} />
                  <Text style={styles.userUsername}>@{item.username}</Text>
                  {isSelected && (
                    <View style={styles.checkCircle}>
                      <Check size={14} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {tagSearchQuery.length < 2 ? 'Type to search for people' : 'No users found'}
              </Text>
            }
          />
        </SafeAreaView>
      </Modal>

      {/* Location Modal */}
      <Modal visible={showLocationModal} animationType="slide" onRequestClose={() => setShowLocationModal(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowLocationModal(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Location</Text>
            <TouchableOpacity onPress={() => { setLocation(''); setShowLocationModal(false); }}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Search size={20} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search locations..."
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
          </View>

          <FlatList
            data={mockLocations}
            keyExtractor={item => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.locationRow}
                onPress={() => { setLocation(item); setShowLocationModal(false); }}
              >
                <MapPin size={20} color={colors.textMuted} />
                <Text style={styles.locationText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Goods Picker Modal */}
      <GoodsPickerModal
        visible={showGoodsModal}
        onClose={() => setShowGoodsModal(false)}
        onSelect={(product) => {
          setTaggedProduct(product);
          setShowGoodsModal(false);
        }}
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
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  postButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  postButtonDisabled: {
    opacity: 0.5,
  },
  postButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  content: {
    flex: 1,
  },
  mediaButtons: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  mediaButton: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: colors.card,
    borderRadius: 16,
    width: '100%',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    marginBottom: 16,
  },
  mediaButtonText: {
    marginTop: 12,
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  mediaButtonSubtext: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 13,
  },
  cameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    gap: 10,
  },
  cameraButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  mediaSection: {
    backgroundColor: colors.card,
  },
  mainPreview: {
    width: width,
    height: width * 1.2,
    backgroundColor: '#000',
  },
  mainPreviewMedia: {
    width: '100%',
    height: '100%',
  },
  carouselIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  carouselText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  thumbnailSection: {
    padding: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 8,
    marginRight: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailActive: {
    borderColor: colors.primary,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailRemove: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    padding: 2,
  },
  addMoreBtn: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  mediaPreviewItem: {
    width: 80,
    height: 80,
    marginRight: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mediaPreviewImage: {
    width: '100%',
    height: '100%',
  },
  removeMediaBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
  videoIndicator: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  videoIndicatorText: {
    color: 'white',
    fontSize: 10,
  },
  captionSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  captionInput: {
    fontSize: 16,
    color: colors.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionText: {
    fontSize: 16,
    color: colors.text,
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionValue: {
    fontSize: 14,
    color: colors.textMuted,
  },
  taggedPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingLeft: 16,
    gap: 8,
  },
  taggedLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  taggedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    gap: 6,
  },
  taggedChipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  doneText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  clearText: {
    color: colors.error,
    fontWeight: '500',
    fontSize: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  userUsername: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 40,
    fontSize: 15,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  locationText: {
    fontSize: 15,
    color: colors.text,
  },
});
