import { useCallback } from 'react';
import { useToast } from '../context/ToastContext';

interface ApiCallOptions {
  successMessage?: string;
  errorMessage?: string;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
}

export function useApiWithToast() {
  const { showSuccess, showError } = useToast();

  const callApi = useCallback(async <T>(
    apiCall: () => Promise<T>,
    options: ApiCallOptions = {}
  ): Promise<T | null> => {
    const {
      successMessage,
      errorMessage = 'Something went wrong. Please try again.',
      showSuccessToast = false,
      showErrorToast = true,
      onSuccess,
      onError,
    } = options;

    try {
      const result = await apiCall();
      
      if (showSuccessToast && successMessage) {
        showSuccess(successMessage);
      }
      
      onSuccess?.(result);
      return result;
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || errorMessage;
      
      if (showErrorToast) {
        showError(message, () => callApi(apiCall, options));
      }
      
      onError?.(error);
      return null;
    }
  }, [showSuccess, showError]);

  // Convenience methods for common operations
  const withLoading = useCallback(async <T>(
    apiCall: () => Promise<T>,
    setLoading: (loading: boolean) => void,
    options: ApiCallOptions = {}
  ): Promise<T | null> => {
    setLoading(true);
    const result = await callApi(apiCall, options);
    setLoading(false);
    return result;
  }, [callApi]);

  return { callApi, withLoading };
}

// Pre-configured error messages for common API operations
export const API_ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  AUTH: 'Authentication failed. Please log in again.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER: 'Server error. Please try again later.',
  LIKE: 'Failed to like. Please try again.',
  COMMENT: 'Failed to post comment. Please try again.',
  FOLLOW: 'Failed to follow user. Please try again.',
  SAVE: 'Failed to save. Please try again.',
  SHARE: 'Failed to share. Please try again.',
  UPLOAD: 'Failed to upload. Please try again.',
  DELETE: 'Failed to delete. Please try again.',
};

export const API_SUCCESS_MESSAGES = {
  LIKE: 'Liked!',
  UNLIKE: 'Unliked',
  COMMENT: 'Comment posted',
  FOLLOW: 'Following',
  UNFOLLOW: 'Unfollowed',
  SAVE: 'Saved to collection',
  UNSAVE: 'Removed from collection',
  SHARE: 'Shared successfully',
  UPLOAD: 'Uploaded successfully',
  DELETE: 'Deleted successfully',
  PROFILE_UPDATE: 'Profile updated',
  SETTINGS_UPDATE: 'Settings saved',
};
