import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import { colors } from '../theme/colors';

const reactions = ['❤️', '😂', '😮', '😢', '😡', '👍', '👎', '🔥'];

interface MessageReactionsProps {
  messageId: string;
  existingReactions?: { emoji: string; count: number; reacted: boolean }[];
  onReact?: (messageId: string, emoji: string) => void;
}

export default function MessageReactions({
  messageId,
  existingReactions = [],
  onReact,
}: MessageReactionsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [localReactions, setLocalReactions] = useState(existingReactions);

  const handleReaction = (emoji: string) => {
    setShowPicker(false);
    
    const existingIndex = localReactions.findIndex(r => r.emoji === emoji);
    
    if (existingIndex >= 0) {
      const existing = localReactions[existingIndex];
      if (existing.reacted) {
        // Remove reaction
        if (existing.count === 1) {
          setLocalReactions(prev => prev.filter((_, i) => i !== existingIndex));
        } else {
          setLocalReactions(prev =>
            prev.map((r, i) =>
              i === existingIndex
                ? { ...r, count: r.count - 1, reacted: false }
                : r
            )
          );
        }
      } else {
        // Add to existing
        setLocalReactions(prev =>
          prev.map((r, i) =>
            i === existingIndex
              ? { ...r, count: r.count + 1, reacted: true }
              : r
          )
        );
      }
    } else {
      // New reaction
      setLocalReactions(prev => [...prev, { emoji, count: 1, reacted: true }]);
    }
    
    onReact?.(messageId, emoji);
  };

  return (
    <View style={styles.container}>
      {/* Existing Reactions */}
      {localReactions.length > 0 && (
        <View style={styles.reactionsRow}>
          {localReactions.map((reaction) => (
            <TouchableOpacity
              key={reaction.emoji}
              style={[
                styles.reactionBubble,
                reaction.reacted && styles.reactionBubbleActive,
              ]}
              onPress={() => handleReaction(reaction.emoji)}
            >
              <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
              <Text style={styles.reactionCount}>{reaction.count}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.addReactionButton}
            onPress={() => setShowPicker(true)}
          >
            <Text style={styles.addReactionText}>+</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Reaction Picker Modal */}
      <Modal visible={showPicker} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPicker(false)}
        >
          <View style={styles.pickerContainer}>
            <View style={styles.picker}>
              {reactions.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.pickerEmoji}
                  onPress={() => handleReaction(emoji)}
                >
                  <Text style={styles.pickerEmojiText}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Quick reaction bar for long press
interface QuickReactionBarProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

export function QuickReactionBar({ onSelect, onClose }: QuickReactionBarProps) {
  return (
    <View style={styles.quickBar}>
      {reactions.slice(0, 6).map((emoji) => (
        <TouchableOpacity
          key={emoji}
          style={styles.quickEmoji}
          onPress={() => {
            onSelect(emoji);
            onClose();
          }}
        >
          <Text style={styles.quickEmojiText}>{emoji}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.quickMore} onPress={onClose}>
        <Text style={styles.quickMoreText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  reactionBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reactionBubbleActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  reactionEmoji: {
    fontSize: 14,
  },
  reactionCount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  addReactionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  addReactionText: {
    fontSize: 16,
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    padding: 16,
  },
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    maxWidth: 280,
    justifyContent: 'center',
  },
  pickerEmoji: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerEmojiText: {
    fontSize: 28,
  },
  quickBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  quickEmoji: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickEmojiText: {
    fontSize: 24,
  },
  quickMore: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
  },
  quickMoreText: {
    fontSize: 20,
    color: colors.textMuted,
  },
});
