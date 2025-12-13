import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import ProfileScreen from '../app/(tabs)/profile';
import { useWeddingStore } from '../stores/wedding-store';

// Mock the router
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useNavigation: jest.fn(() => ({
    setOptions: jest.fn(),
  })),
  useFocusEffect: jest.fn(),
  Stack: {
    Screen: ({ children }: any) => children,
  },
}));

// Mock the wedding store
jest.mock('../stores/wedding-store', () => ({
  useWeddingStore: jest.fn(),
}));

// Mock other dependencies
jest.mock('../services/imageUpload', () => ({
  pickAndUploadProfileImage: jest.fn(),
}));

describe('Favorites Navigation Integration', () => {
  const mockPush = jest.fn();
  const mockBack = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      back: mockBack,
    });
    
    (useWeddingStore as jest.Mock).mockReturnValue({
      weddingDetails: {
        coupleName: 'Test Couple',
        weddingDate: '2024-06-15',
        weddingLocation: 'Test Location',
        totalBudget: 500000,
      },
      vendors: [
        {
          id: '1',
          name: 'Test Vendor 1',
          category: 'Photography',
          rating: 4.5,
          coverImage: 'test-image.jpg',
          location: 'Test City',
          priceRange: '₹50,000 - ₹1,00,000',
        },
        {
          id: '2',
          name: 'Test Vendor 2',
          category: 'Catering',
          rating: 4.8,
          coverImage: 'test-image2.jpg',
          location: 'Test City',
          priceRange: '₹1,00,000 - ₹2,00,000',
        },
      ],
      favoriteVendors: ['1', '2'],
      initialize: jest.fn(),
      setWeddingDetails: jest.fn(),
      updateProfileImage: jest.fn(),
      toggleFavoriteVendor: jest.fn(),
      loading: false,
    });
  });

  it('should navigate to favorites page when header is pressed', async () => {
    const { getByText } = render(<ProfileScreen />);
    
    const favoritesHeader = getByText('Favorite Vendors (2)');
    fireEvent.press(favoritesHeader);
    
    expect(mockPush).toHaveBeenCalledWith('/favorites');
  });

  it('should navigate to vendors page when no favorites exist', async () => {
    (useWeddingStore as jest.Mock).mockReturnValue({
      weddingDetails: {
        coupleName: 'Test Couple',
        weddingDate: '2024-06-15',
        weddingLocation: 'Test Location',
        totalBudget: 500000,
      },
      vendors: [],
      favoriteVendors: [],
      initialize: jest.fn(),
      setWeddingDetails: jest.fn(),
      updateProfileImage: jest.fn(),
      toggleFavoriteVendor: jest.fn(),
      loading: false,
    });

    const { getByText } = render(<ProfileScreen />);
    
    const favoritesHeader = getByText('Favorite Vendors');
    fireEvent.press(favoritesHeader);
    
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/vendors');
  });

  it('should show View All button when there are more than displayed favorites', async () => {
    // Mock more favorites to trigger View All button
    (useWeddingStore as jest.Mock).mockReturnValue({
      weddingDetails: {
        coupleName: 'Test Couple',
        weddingDate: '2024-06-15',
        weddingLocation: 'Test Location',
        totalBudget: 500000,
      },
      vendors: Array.from({ length: 10 }, (_, i) => ({
        id: `${i + 1}`,
        name: `Test Vendor ${i + 1}`,
        category: i < 5 ? 'Photography' : 'Catering',
        rating: 4.5,
        coverImage: 'test-image.jpg',
        location: 'Test City',
        priceRange: '₹50,000 - ₹1,00,000',
      })),
      favoriteVendors: Array.from({ length: 10 }, (_, i) => `${i + 1}`),
      initialize: jest.fn(),
      setWeddingDetails: jest.fn(),
      updateProfileImage: jest.fn(),
      toggleFavoriteVendor: jest.fn(),
      loading: false,
    });

    const { getByText } = render(<ProfileScreen />);
    
    const viewAllButton = getByText('View All Favorites');
    expect(viewAllButton).toBeTruthy();
    
    fireEvent.press(viewAllButton);
    expect(mockPush).toHaveBeenCalledWith('/favorites');
  });

  it('should show loading state when data is loading', async () => {
    (useWeddingStore as jest.Mock).mockReturnValue({
      weddingDetails: null,
      vendors: [],
      favoriteVendors: [],
      initialize: jest.fn(),
      setWeddingDetails: jest.fn(),
      updateProfileImage: jest.fn(),
      toggleFavoriteVendor: jest.fn(),
      loading: true,
    });

    const { getByText } = render(<ProfileScreen />);
    
    expect(getByText('Loading your favorites...')).toBeTruthy();
  });

  it('should handle navigation errors gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    mockPush.mockImplementation(() => {
      throw new Error('Navigation failed');
    });

    const { getByText } = render(<ProfileScreen />);
    
    const favoritesHeader = getByText('Favorite Vendors (2)');
    fireEvent.press(favoritesHeader);
    
    expect(consoleSpy).toHaveBeenCalledWith('Navigation error:', expect.any(Error));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/vendors'); // Fallback navigation
    
    consoleSpy.mockRestore();
  });
});