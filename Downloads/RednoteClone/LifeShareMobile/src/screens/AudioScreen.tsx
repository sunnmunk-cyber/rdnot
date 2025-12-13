import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  Animated,
  Modal,
  Share,
  Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const GRID_SIZE = (width - 6) / 3;

interface AudioScreenParams {
  audioName: string;
  audioId?: string;
  originalCreator?: string;
  creatorAvatar?: string;
}

// Mock reels using this audio
const MOCK_AUDIO_REELS = [
  { id: '1', thumbnail: 'https://picsum.photos/200/350?random=1', views: '1.2M' },
  { id: '2', thumbnail: 'https://picsum.photos/200/350?random=2', views: '890K' },
  { id: '3', thumbnail: 'https://picsum.photos/200/350?random=3', views: '456K' },
  { id: '4', thumbnail: 'https://picsum.photos/200/350?random=4', views: '234K' },
  { id: '5', thumbnail: 'https://picsum.photos/200/350?random=5', views: '123K' },
  { id: '6', thumbnail: 'https://picsum.photos/200/350?random=6', views: '98K' },
  { id: '7', thumbnail: 'https://picsum.photos/200/350?random=7', views: '67K' },
  { id: '8', thumbnail: 'https://picsum.photos/200/350?random=8', views: '45K' },
  { id: '9', thumbnail: 'https://picsum.photos/200/350?random=9', views: '23K' },
];

export default function AudioScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const params = route.params as AudioScreenParams;
  
  const [isSaved, setIsSaved] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [moreOptionsVisible, setMoreOptionsVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;

  // Spinning animation for the disc
  React.useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    spin.start();
    return () => spin.stop();
  }, []);

  const spinInterpolate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleSaveAudio = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSaved(!isSaved);
  };

  const handleUseAudio = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('Create', { 
      mode: 'reel',
      audioName: params.audioName,
      audioId: params.audioId,
    });
  };

  const handleReelPress = (_reelId: string, index: number) => {
    // Navigate to reels view starting from this reel
    navigation.navigate('Reels', {
      initialIndex: index,
      title: params.audioName,
    });
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    Animated.sequence([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setToastVisible(false));
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `Check out this audio: ${params.audioName || 'Original Audio'}\n\nhttps://lifeshare.app/audio/${params.audioId || 'audio'}`,
        title: params.audioName || 'Share Audio',
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleCopyLink = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const link = `https://lifeshare.app/audio/${params.audioId || 'audio'}`;
    Clipboard.setString(link);
    setMoreOptionsVisible(false);
    showToast('Link copied to clipboard');
  };

  const handleAddToFavorites = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsFavorite(!isFavorite);
    setMoreOptionsVisible(false);
    showToast(isFavorite ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleWhySeeing = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMoreOptionsVisible(false);
    // Show explanation modal or navigate to info screen
    showToast('This audio is trending in your region');
  };

  const handleReport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMoreOptionsVisible(false);
    // Navigate to report screen or show report modal
    navigation.navigate('Report', { 
      type: 'audio', 
      id: params.audioId,
      name: params.audioName 
    });
  };

  const renderReelItem = ({ item, index }: { item: typeof MOCK_AUDIO_REELS[0]; index: number }) => (
    <TouchableOpacity 
      style={styles.reelItem} 
      onPress={() => handleReelPress(item.id, index)}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.reelThumbnail} />
      <View style={styles.reelOverlay}>
        <Ionicons name="play" size={12} color="white" />
        <Text style={styles.reelViews}>{item.views}</Text>
      </View>
    </TouchableOpacity>
  );

  const isOriginalAudio = params.audioName?.toLowerCase().includes('original');

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Audio</Text>
          <TouchableOpacity 
            style={styles.moreButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setMoreOptionsVisible(true);
            }}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* Audio Info Section */}
        <View style={styles.audioInfoSection}>
          {/* Spinning Disc */}
          <Animated.View style={[styles.discContainer, { transform: [{ rotate: spinInterpolate }] }]}>
            <View style={styles.discOuter}>
              <View style={styles.discInner}>
                <Image 
                  source={{ uri: params.creatorAvatar || 'https://ui-avatars.com/api/?name=Audio&background=random' }} 
                  style={styles.discImage} 
                />
              </View>
            </View>
          </Animated.View>

          {/* Audio Details */}
          <View style={styles.audioDetails}>
            <Text style={styles.audioName} numberOfLines={2}>{params.audioName || 'Original Audio'}</Text>
            
            {isOriginalAudio ? (
              <TouchableOpacity 
                style={styles.creatorRow}
                onPress={() => navigation.navigate('Profile', { username: params.originalCreator })}
              >
                <Text style={styles.originalLabel}>Original audio</Text>
                <Text style={styles.creatorName}>@{params.originalCreator || 'creator'}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.artistName}>{params.originalCreator || 'Unknown Artist'}</Text>
            )}

            <Text style={styles.usageCount}>{MOCK_AUDIO_REELS.length * 1234} Reels</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.useButton]} 
            onPress={handleUseAudio}
          >
            <Ionicons name="musical-notes" size={20} color={colors.white} />
            <Text style={styles.useButtonText}>Use this audio</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.saveButton, isSaved && styles.savedButton]} 
            onPress={handleSaveAudio}
          >
            <Ionicons 
              name={isSaved ? "bookmark" : "bookmark-outline"} 
              size={20} 
              color={isSaved ? colors.primary : colors.white} 
            />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.shareButton]} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* Reels Grid */}
        <View style={styles.reelsSection}>
          <Text style={styles.sectionTitle}>Reels with this audio</Text>
          <FlatList
            data={MOCK_AUDIO_REELS}
            renderItem={renderReelItem}
            keyExtractor={(item) => item.id}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.reelsGrid}
          />
        </View>
      </SafeAreaView>

      {/* More Options Modal */}
      <Modal
        visible={moreOptionsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMoreOptionsVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setMoreOptionsVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            
            <TouchableOpacity style={styles.modalOption} onPress={handleShare}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="share-social-outline" size={24} color={colors.white} />
              </View>
              <Text style={styles.modalOptionText}>Share audio</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalOption} onPress={handleCopyLink}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="link-outline" size={24} color={colors.white} />
              </View>
              <Text style={styles.modalOptionText}>Copy link</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalOption} onPress={handleAddToFavorites}>
              <View style={styles.modalIconContainer}>
                <Ionicons 
                  name={isFavorite ? "star" : "star-outline"} 
                  size={24} 
                  color={isFavorite ? '#FFD700' : colors.white} 
                />
              </View>
              <Text style={styles.modalOptionText}>
                {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalOption} onPress={handleWhySeeing}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="information-circle-outline" size={24} color={colors.white} />
              </View>
              <Text style={styles.modalOptionText}>Why you're seeing this</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modalOption, styles.modalOptionLast]} onPress={handleReport}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="flag-outline" size={24} color="#FF4444" />
              </View>
              <Text style={[styles.modalOptionText, { color: '#FF4444' }]}>Report</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Toast */}
      {toastVisible && (
        <Animated.View style={[styles.toast, { opacity: toastOpacity }]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  moreButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  audioInfoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  discContainer: {
    marginRight: 20,
  },
  discOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#333',
  },
  discInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 8,
    borderColor: '#222',
  },
  discImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  audioDetails: {
    flex: 1,
  },
  audioName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
  },
  originalLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  creatorName: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  artistName: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  usageCount: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  actionButton: {
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  useButton: {
    flex: 1,
    backgroundColor: colors.primary,
    gap: 8,
  },
  useButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    width: 44,
    backgroundColor: '#333',
  },
  savedButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  shareButton: {
    width: 44,
    backgroundColor: '#333',
  },
  reelsSection: {
    flex: 1,
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  reelsGrid: {
    paddingHorizontal: 1,
  },
  reelItem: {
    width: GRID_SIZE,
    height: GRID_SIZE * 1.4,
    margin: 1,
  },
  reelThumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
  },
  reelOverlay: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reelViews: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    paddingTop: 12,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#666',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  modalOptionLast: {
    borderTopWidth: 1,
    borderTopColor: '#333',
    marginTop: 8,
    paddingTop: 20,
  },
  modalIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  modalOptionText: {
    fontSize: 16,
    color: colors.white,
    fontWeight: '500',
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#333',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  toastText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
});
