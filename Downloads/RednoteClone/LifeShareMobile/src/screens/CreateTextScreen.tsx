import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { postsApi } from '../services/api';

const backgroundOptions = [
  { id: '1', colors: ['#667eea', '#764ba2'] },
  { id: '2', colors: ['#f093fb', '#f5576c'] },
  { id: '3', colors: ['#4facfe', '#00f2fe'] },
  { id: '4', colors: ['#43e97b', '#38f9d7'] },
  { id: '5', colors: ['#fa709a', '#fee140'] },
  { id: '6', colors: ['#a8edea', '#fed6e3'] },
  { id: '7', colors: ['#ff9a9e', '#fecfef'] },
  { id: '8', colors: ['#667eea', '#764ba2'] },
];

const fontOptions = [
  { id: 'default', name: 'Default', style: {} },
  { id: 'bold', name: 'Bold', style: { fontWeight: 'bold' as const } },
  { id: 'italic', name: 'Italic', style: { fontStyle: 'italic' as const } },
  { id: 'serif', name: 'Serif', style: { fontFamily: 'serif' } },
];

export default function CreateTextScreen() {
  const navigation = useNavigation<any>();
  const [text, setText] = useState('');
  const [selectedBackground, setSelectedBackground] = useState(backgroundOptions[0]);
  const [selectedFont, setSelectedFont] = useState(fontOptions[0]);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [isPosting, setIsPosting] = useState(false);

  const handlePost = async () => {
    if (!text.trim()) return;
    setIsPosting(true);
    
    try {
      const formData = new FormData();
      formData.append('title', text.slice(0, 50)); // Use start of text as title
      formData.append('description', text);
      formData.append('postType', 'text');
      // Store style info in description as JSON or separate field if backend supported
      // For now just plain text post.
      // We also send a placeholder image or empty string if allowed by backend schema.
      formData.append('imageUrl', 'https://via.placeholder.com/600x400?text=' + encodeURIComponent(text.slice(0, 20)));

      // @ts-ignore
      await postsApi.create(formData);
      
      navigation.goBack();
      // Ideally show success toast
    } catch (error) {
      console.error('Post failed:', error);
      // Show error
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Text Post</Text>
        <TouchableOpacity
          onPress={handlePost}
          disabled={!text.trim() || isPosting}
        >
          <Text style={[styles.postText, (!text.trim() || isPosting) && styles.postTextDisabled]}>
            {isPosting ? 'Posting...' : 'Post'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Preview */}
          <View style={styles.previewContainer}>
            <LinearGradient
              colors={selectedBackground.colors as [string, string]}
              style={styles.preview}
            >
              <Text
                style={[
                  styles.previewText,
                  selectedFont.style,
                  { textAlign },
                ]}
              >
                {text || 'Start typing...'}
              </Text>
            </LinearGradient>
          </View>

          {/* Text Input */}
          <View style={styles.inputSection}>
            <TextInput
              style={styles.textInput}
              placeholder="What's on your mind?"
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={280}
            />
            <Text style={styles.charCount}>{text.length}/280</Text>
          </View>

          {/* Background Options */}
          <View style={styles.optionSection}>
            <Text style={styles.optionTitle}>Background</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.backgroundOptions}>
                {backgroundOptions.map((bg) => (
                  <TouchableOpacity
                    key={bg.id}
                    onPress={() => setSelectedBackground(bg)}
                  >
                    <LinearGradient
                      colors={bg.colors as [string, string]}
                      style={[
                        styles.backgroundOption,
                        selectedBackground.id === bg.id && styles.backgroundOptionSelected,
                      ]}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Font Options */}
          <View style={styles.optionSection}>
            <Text style={styles.optionTitle}>Font Style</Text>
            <View style={styles.fontOptions}>
              {fontOptions.map((font) => (
                <TouchableOpacity
                  key={font.id}
                  style={[
                    styles.fontOption,
                    selectedFont.id === font.id && styles.fontOptionSelected,
                  ]}
                  onPress={() => setSelectedFont(font)}
                >
                  <Text
                    style={[
                      styles.fontOptionText,
                      font.style,
                      selectedFont.id === font.id && styles.fontOptionTextSelected,
                    ]}
                  >
                    {font.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Alignment Options */}
          <View style={styles.optionSection}>
            <Text style={styles.optionTitle}>Alignment</Text>
            <View style={styles.alignOptions}>
              {(['left', 'center', 'right'] as const).map((align) => (
                <TouchableOpacity
                  key={align}
                  style={[
                    styles.alignOption,
                    textAlign === align && styles.alignOptionSelected,
                  ]}
                  onPress={() => setTextAlign(align)}
                >
                  <Ionicons
                    name={`text-${align === 'left' ? 'left' : align === 'right' ? 'right' : 'center'}` as any}
                    size={20}
                    color={textAlign === align ? colors.primary : colors.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    fontWeight: '600',
    color: colors.text,
  },
  postText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  postTextDisabled: {
    color: colors.textMuted,
  },
  content: {
    flex: 1,
  },
  previewContainer: {
    padding: 16,
    alignItems: 'center',
  },
  preview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  previewText: {
    color: colors.white,
    fontSize: 24,
    lineHeight: 32,
  },
  inputSection: {
    padding: 16,
    backgroundColor: colors.card,
    marginBottom: 8,
  },
  textInput: {
    fontSize: 16,
    color: colors.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 8,
  },
  optionSection: {
    padding: 16,
    backgroundColor: colors.card,
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  backgroundOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  backgroundOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  backgroundOptionSelected: {
    borderWidth: 3,
    borderColor: colors.text,
  },
  fontOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  fontOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  fontOptionSelected: {
    backgroundColor: colors.primary + '20',
  },
  fontOptionText: {
    color: colors.text,
    fontSize: 14,
  },
  fontOptionTextSelected: {
    color: colors.primary,
  },
  alignOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  alignOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alignOptionSelected: {
    backgroundColor: colors.primary + '20',
  },
});
