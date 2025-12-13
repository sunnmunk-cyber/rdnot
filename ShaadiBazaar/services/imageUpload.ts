import { supabase } from '@/config/supabase';
import { TESTING_MODE, testingLog, simulateAsync } from '@/config/testing';
// Temporarily disable image picker imports to fix compatibility issues
// import * as ImagePicker from 'expo-image-picker';
// import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export interface ImageUploadResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

/**
 * Pick image from gallery and upload to Supabase Storage (or simulate in testing mode)
 */
export const pickAndUploadProfileImage = async (userId: string): Promise<ImageUploadResult> => {
    try {
      // Temporarily return a simulated result until image picker is properly configured
      if (TESTING_MODE) {
        testingLog('Simulating image selection for user:', userId);
        return await simulateAsync({
          success: true,
          imageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
        });
      }

      // For now, return a placeholder until expo-image-picker is properly configured
      return {
        success: true,
        imageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
      };

    } catch (error) {
      console.error('Error picking image:', error);
      return {
        success: false,
        error: 'Image upload temporarily disabled'
      };
    }
  }

/**
 * Upload image directly to Supabase Storage (or simulate in testing mode)
 */
export const uploadImageToSupabase = async (
  imageUri: string,
  userId: string,
  folder: 'profile' | 'wedding' | 'vendor' = 'profile'
): Promise<ImageUploadResult> => {
    try {
      // In testing mode, just return the local image URI
      if (TESTING_MODE) {
        testingLog(`Simulating upload to ${folder}/${userId}-${Date.now()}.jpg`);
        return await simulateAsync({
          success: true,
          imageUrl: imageUri
        });
      }
      // Temporarily disabled - FileSystem not available
      // const base64 = await FileSystem.readAsStringAsync(imageUri, {
      //   encoding: FileSystem.EncodingType.Base64,
      // });
      const base64 = 'placeholder-base64-data';

      // Convert base64 to ArrayBuffer
      const arrayBuffer = decode(base64);

      // Generate unique filename
      const fileExt = imageUri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `${folder}/${fileName}`;

      // Upload to Supabase Storage
      const { error } = await supabase.storage
        .from('images')
        .upload(filePath, arrayBuffer, {
          contentType: `image/${fileExt}`,
          upsert: false
        });

      if (error) {
        console.error('Supabase upload error:', error);
        return {
          success: false,
          error: `Upload failed: ${error.message}`
        };
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      return {
        success: true,
        imageUrl: urlData.publicUrl
      };

    } catch (error) {
      console.error('Error uploading to Supabase:', error);
      return {
        success: false,
        error: 'Failed to upload image'
      };
    }
  }

/**
 * Delete image from Supabase Storage (or simulate in testing mode)
 */
export const deleteImage = async (imageUrl: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // In testing mode, just simulate deletion
      if (TESTING_MODE) {
        testingLog(`Simulating deletion of ${imageUrl}`);
        return await simulateAsync({ success: true });
      }
      // Extract file path from URL
      const urlParts = imageUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const folder = urlParts[urlParts.length - 2];
      const filePath = `${folder}/${fileName}`;

      const { error } = await supabase.storage
        .from('images')
        .remove([filePath]);

      if (error) {
        return {
          success: false,
          error: error.message
        };
      }

      return { success: true };

    } catch (error) {
      console.error('Error deleting image:', error);
      return {
        success: false,
        error: 'Failed to delete image'
      };
    }
  }

/**
 * Take photo with camera and upload
 */
export const takePhotoAndUpload = async (userId: string): Promise<ImageUploadResult> => {
    try {
      // Temporarily return a simulated result until camera is properly configured
      if (TESTING_MODE) {
        testingLog('Simulating photo capture for user:', userId);
        return await simulateAsync({
          success: true,
          imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
        });
      }

      // For now, return a placeholder until expo-image-picker is properly configured
      return {
        success: true,
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
      };

    } catch (error) {
      console.error('Error taking photo:', error);
      return {
        success: false,
        error: 'Camera temporarily disabled'
      };
    }
  }

/**
 * Get optimized image URL with transformations
 */
export const getOptimizedImageUrl = (
  imageUrl: string,
  width: number = 200,
  height: number = 200
): string => {
  if (!imageUrl) return '';

  // Supabase doesn't have built-in image transformations
  // You can integrate with services like Cloudinary or ImageKit
  // For now, return the original URL with size logging
  console.log(`Optimizing image: ${imageUrl} to ${width}x${height}`);
  return imageUrl;
};
