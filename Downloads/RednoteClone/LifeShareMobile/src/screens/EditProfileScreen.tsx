import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
    ActivityIndicator,
    Switch
  } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Camera, ArrowLeft, Check } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, uploadApi } from '../services/api';
import { colors } from '../theme/colors';
import { User } from '../types';
import { useAuth } from '../context/AuthContext';
import { MOCK_USER } from '../services/mockData';

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as { user?: User } | undefined;
  const { user: authUser, refreshUser } = useAuth();
  const user = params?.user || authUser || MOCK_USER;
  const queryClient = useQueryClient();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || null);
  const [gender, setGender] = useState(user?.gender || 'other');
  const [birthday, setBirthday] = useState(user?.birthday || '');
  const [region, setRegion] = useState(user?.region || '');
  const [isPrivate, setIsPrivate] = useState(user?.isPrivate === 1);
  const [isLoading, setIsLoading] = useState(false);

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted }}>No user data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  const updateMutation = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: async () => {
      await refreshUser();
      queryClient.invalidateQueries({ queryKey: ['me'] });
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    },
    onError: () => {
      Alert.alert('Error', 'Failed to update profile');
      setIsLoading(false);
    }
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      let avatarUrl = avatar;

      // If avatar is a local file (from ImagePicker), upload it
      if (avatar && avatar !== user.avatar && !avatar.startsWith('http')) {
        const formData = new FormData();
        const filename = avatar.split('/').pop() || 'avatar.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        // @ts-ignore - React Native FormData expects this structure
        formData.append('file', { uri: avatar, name: filename, type });
        
        const response = await uploadApi.uploadFile(formData);
        avatarUrl = response.data.url;
      }

        updateMutation.mutate({
          displayName,
          bio,
          avatar: avatarUrl || user.avatar,
          gender,
          birthday,
          region,
          isPrivate: isPrivate ? 1 : 0
        });
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('Error', 'Failed to save profile');
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Check size={24} color={colors.primary} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={pickImage} style={styles.avatarWrapper}>
            <Image
              source={{ uri: avatar || 'https://via.placeholder.com/150' }}
              style={styles.avatar}
            />
            <View style={styles.cameraIcon}>
              <Camera size={20} color="white" />
            </View>
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>Change Profile Photo</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your Name"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>RedNote ID</Text>
          <Text style={styles.readOnlyText}>{user?.username || 'user_id'}</Text>
          <Text style={styles.helperText}>The ID can only be changed once every 30 days.</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Bio</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Write something about yourself..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Gender</Text>
          <View style={styles.genderContainer}>
            {(['male', 'female', 'other'] as const).map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.genderOption,
                  gender === item && styles.genderOptionActive
                ]}
                onPress={() => setGender(item)}
              >
                <Text style={[
                  styles.genderText,
                  gender === item && styles.genderTextActive
                ]}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Birthday</Text>
          <TextInput
            style={styles.input}
            value={birthday}
            onChangeText={setBirthday}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Region</Text>
          <TextInput
            style={styles.input}
            value={region}
            onChangeText={setRegion}
            placeholder="Your Location"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.label}>Private Account</Text>
            <Text style={styles.helperText}>Only approved followers can see your posts.</Text>
          </View>
          <Switch
            value={isPrivate}
            onValueChange={setIsPrivate}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="white"
          />
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  backButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    padding: 8,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: colors.background,
  },
  changePhotoText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    minHeight: 120,
  },
    readOnlyText: {
      fontSize: 16,
      color: colors.textSecondary,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    helperText: {
      fontSize: 12,
      color: colors.textMuted,
      marginTop: 4,
      paddingHorizontal: 4,
    },
    genderContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    genderOption: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    genderOptionActive: {
      backgroundColor: colors.primary + '10',
      borderColor: colors.primary,
    },
    genderText: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    genderTextActive: {
      color: colors.primary,
      fontWeight: '600',
    },
    switchRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 32,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
  });
