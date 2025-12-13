import {
  pickAndUploadProfileImage,
  uploadImageToSupabase,
  deleteImage,
  takePhotoAndUpload,
  getOptimizedImageUrl
} from '@/services/imageUpload';
import * as ImagePicker from 'expo-image-picker';
import { TESTING_MODE } from '@/config/testing';

// Mock the testing config to ensure we're in testing mode
jest.mock('@/config/testing', () => ({
  TESTING_MODE: true,
  testingLog: jest.fn(),
  simulateAsync: jest.fn((result) => Promise.resolve(result))
}));

describe('ImageUpload Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('pickAndUploadProfileImage', () => {
    it('should successfully pick and upload image in testing mode', async () => {
      const result = await pickAndUploadProfileImage('test-user-123');
      
      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('file://test-image.jpg');
      expect(result.error).toBeUndefined();
    });

    it('should handle permission denied', async () => {
      (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock)
        .mockResolvedValueOnce({ status: 'denied' });

      const result = await pickAndUploadProfileImage('test-user-123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Camera roll permissions are required to upload images');
    });

    it('should handle cancelled image selection', async () => {
      (ImagePicker.launchImageLibraryAsync as jest.Mock)
        .mockResolvedValueOnce({ canceled: true });

      const result = await pickAndUploadProfileImage('test-user-123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Image selection was cancelled');
    });

    it('should handle image picker errors', async () => {
      (ImagePicker.launchImageLibraryAsync as jest.Mock)
        .mockRejectedValueOnce(new Error('Picker failed'));

      const result = await pickAndUploadProfileImage('test-user-123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to pick image');
    });
  });

  describe('takePhotoAndUpload', () => {
    it('should successfully take photo and upload in testing mode', async () => {
      const result = await takePhotoAndUpload('test-user-123');
      
      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('file://test-camera-image.jpg');
      expect(result.error).toBeUndefined();
    });

    it('should handle camera permission denied', async () => {
      (ImagePicker.requestCameraPermissionsAsync as jest.Mock)
        .mockResolvedValueOnce({ status: 'denied' });

      const result = await takePhotoAndUpload('test-user-123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Camera permissions are required to take photos');
    });

    it('should handle cancelled photo capture', async () => {
      (ImagePicker.launchCameraAsync as jest.Mock)
        .mockResolvedValueOnce({ canceled: true });

      const result = await takePhotoAndUpload('test-user-123');
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Photo capture was cancelled');
    });
  });

  describe('uploadImageToSupabase', () => {
    it('should simulate upload in testing mode', async () => {
      const result = await uploadImageToSupabase(
        'file://test-image.jpg',
        'test-user-123',
        'profile'
      );
      
      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('file://test-image.jpg');
    });
  });

  describe('deleteImage', () => {
    it('should simulate deletion in testing mode', async () => {
      const result = await deleteImage('file://test-image.jpg');
      
      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
    });
  });

  describe('getOptimizedImageUrl', () => {
    it('should return original URL when no transformations available', () => {
      const originalUrl = 'https://example.com/image.jpg';
      const result = getOptimizedImageUrl(originalUrl, 200, 200);
      
      expect(result).toBe(originalUrl);
    });

    it('should return empty string for empty input', () => {
      const result = getOptimizedImageUrl('');
      
      expect(result).toBe('');
    });
  });
});
