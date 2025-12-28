import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

interface DuetStitchProps {
  originalVideo: {
    uri: string;
    user: { username: string; avatar: string };
    caption: string;
  };
  mode: 'duet' | 'stitch';
  onClose: () => void;
  onRecord: (uri: string) => void;
}

export default function DuetStitch({
  originalVideo,
  mode,
  onClose,
  onRecord,
}: DuetStitchProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [layout, setLayout] = useState<'side' | 'top'>('side');

  const startRecording = () => {
    setIsRecording(true);
    // Simulate recording duration
    setTimeout(() => {
        stopRecording();
    }, 3000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    // Mock recorded video URI
    setRecordedUri('https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-in-front-of-a-colorful-wall-39755-large.mp4'); 
  };

  const handlePost = () => {
    if (recordedUri) {
      onRecord(recordedUri);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={28} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.title}>
          {mode === 'duet' ? 'Duet' : 'Stitch'} with @{originalVideo.user.username}
        </Text>
        <TouchableOpacity>
          <Ionicons name="settings-outline" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Preview Area */}
      <View style={styles.previewContainer}>
        {mode === 'duet' ? (
          <View style={[styles.duetLayout, layout === 'top' && styles.duetLayoutTop]}>
            {/* Original Video */}
            <View style={styles.videoHalf}>
              <LinearGradient colors={['#667eea', '#764ba2']} style={styles.videoPlaceholder}>
                <Text style={styles.placeholderText}>Original</Text>
              </LinearGradient>
            </View>
            {/* Your Recording */}
            <View style={styles.videoHalf}>
              <LinearGradient colors={['#f093fb', '#f5576c']} style={styles.videoPlaceholder}>
                <Text style={styles.placeholderText}>You</Text>
                {!recordedUri && (
                  <Ionicons name="videocam" size={40} color="rgba(255,255,255,0.5)" />
                )}
              </LinearGradient>
            </View>
          </View>
        ) : (
          <View style={styles.stitchLayout}>
            {/* Original Video Clip */}
            <View style={styles.stitchOriginal}>
              <LinearGradient colors={['#667eea', '#764ba2']} style={styles.videoPlaceholder}>
                <Text style={styles.placeholderText}>Original Clip (5s)</Text>
              </LinearGradient>
            </View>
            {/* Your Recording */}
            <View style={styles.stitchYours}>
              <LinearGradient colors={['#f093fb', '#f5576c']} style={styles.videoPlaceholder}>
                <Text style={styles.placeholderText}>Your Response</Text>
              </LinearGradient>
            </View>
          </View>
        )}
      </View>

      {/* Layout Options (Duet only) */}
      {mode === 'duet' && (
        <View style={styles.layoutOptions}>
          <TouchableOpacity
            style={[styles.layoutOption, layout === 'side' && styles.layoutOptionActive]}
            onPress={() => setLayout('side')}
          >
            <View style={styles.layoutPreviewSide}>
              <View style={styles.layoutPreviewHalf} />
              <View style={styles.layoutPreviewHalf} />
            </View>
            <Text style={styles.layoutText}>Side by Side</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.layoutOption, layout === 'top' && styles.layoutOptionActive]}
            onPress={() => setLayout('top')}
          >
            <View style={styles.layoutPreviewTop}>
              <View style={styles.layoutPreviewHalf} />
              <View style={styles.layoutPreviewHalf} />
            </View>
            <Text style={styles.layoutText}>Top & Bottom</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.effectButton}>
          <Ionicons name="color-wand-outline" size={24} color={colors.white} />
          <Text style={styles.effectText}>Effects</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPress={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? (
            <View style={styles.stopIcon} />
          ) : (
            <View style={styles.recordIcon} />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.effectButton}>
          <Ionicons name="camera-reverse-outline" size={24} color={colors.white} />
          <Text style={styles.effectText}>Flip</Text>
        </TouchableOpacity>
      </View>

      {/* Post Button */}
      {recordedUri && (
        <TouchableOpacity style={styles.postButton} onPress={handlePost}>
          <Text style={styles.postButtonText}>Next</Text>
          <Ionicons name="arrow-forward" size={20} color={colors.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// Selection Modal
interface DuetStitchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (mode: 'duet' | 'stitch') => void;
}

export function DuetStitchModal({ visible, onClose, onSelect }: DuetStitchModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Create with this video</Text>
          
          <TouchableOpacity style={styles.modalOption} onPress={() => onSelect('duet')}>
            <View style={styles.modalOptionIcon}>
              <Ionicons name="people" size={28} color={colors.primary} />
            </View>
            <View style={styles.modalOptionInfo}>
              <Text style={styles.modalOptionTitle}>Duet</Text>
              <Text style={styles.modalOptionDesc}>
                Record side-by-side with this video
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modalOption} onPress={() => onSelect('stitch')}>
            <View style={styles.modalOptionIcon}>
              <Ionicons name="cut" size={28} color={colors.primary} />
            </View>
            <View style={styles.modalOptionInfo}>
              <Text style={styles.modalOptionTitle}>Stitch</Text>
              <Text style={styles.modalOptionDesc}>
                Use a clip from this video in yours
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  title: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    padding: 16,
  },
  duetLayout: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  duetLayoutTop: {
    flexDirection: 'column',
  },
  videoHalf: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 8,
  },
  stitchLayout: {
    flex: 1,
  },
  stitchOriginal: {
    height: 150,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  stitchYours: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  layoutOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 16,
  },
  layoutOption: {
    alignItems: 'center',
    opacity: 0.6,
  },
  layoutOptionActive: {
    opacity: 1,
  },
  layoutPreviewSide: {
    width: 50,
    height: 30,
    flexDirection: 'row',
    gap: 2,
  },
  layoutPreviewTop: {
    width: 50,
    height: 30,
    gap: 2,
  },
  layoutPreviewHalf: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  layoutText: {
    color: colors.white,
    fontSize: 12,
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 40,
  },
  effectButton: {
    alignItems: 'center',
  },
  effectText: {
    color: colors.white,
    fontSize: 12,
    marginTop: 4,
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButtonActive: {
    borderColor: colors.error,
  },
  recordIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.error,
  },
  stopIcon: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: colors.error,
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginHorizontal: 16,
    marginBottom: 30,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  postButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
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
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    marginBottom: 12,
  },
  modalOptionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary + '30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOptionInfo: {
    flex: 1,
    marginLeft: 16,
  },
  modalOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  modalOptionDesc: {
    fontSize: 13,
    color: '#aaa',
    marginTop: 2,
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#888',
    fontSize: 16,
  },
});
