import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase, handleSupabaseError } from '@/config/supabase';
import {
  VendorSchema,
  VendorSearchFiltersSchema,
  type Vendor,
  type VendorReview,
  type VendorBooking,
  type VendorInquiry,
  type VendorSearchFilters,
  type VendorLocation
} from "@/schemas/wedding";

// Vendor store state interface
interface VendorState {
  // State
  vendors: Vendor[];
  favoriteVendors: string[];
  reviews: VendorReview[];
  bookings: VendorBooking[];
  inquiries: VendorInquiry[];
  loading: boolean;
  error: string | null;

  // Vendor Management
  loadVendors: () => Promise<void>;
  createVendor: (vendor: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; vendor?: Vendor; error?: string }>;
  updateVendor: (vendorId: string, updates: Partial<Vendor>) => Promise<{ success: boolean; error?: string }>;
  deleteVendor: (vendorId: string) => Promise<{ success: boolean; error?: string }>;
  getVendorById: (vendorId: string) => Vendor | null;

  // Search & Filtering
  searchVendors: (filters: VendorSearchFilters) => Promise<{ success: boolean; vendors?: Vendor[]; error?: string }>;
  searchVendorsByLocation: (location: VendorLocation, radius: number) => Promise<{ success: boolean; vendors?: Vendor[]; error?: string }>;
  filterVendorsByPrice: (minPrice: number, maxPrice: number) => Promise<{ success: boolean; vendors?: Vendor[]; error?: string }>;
  filterVendorsByRating: (minRating: number) => Promise<{ success: boolean; vendors?: Vendor[]; error?: string }>;
  sortVendors: (vendors: Vendor[], sortBy: 'rating' | 'price' | 'distance' | 'popularity', order: 'asc' | 'desc') => Vendor[];

  // Favorites
  toggleFavoriteVendor: (vendorId: string) => Promise<{ success: boolean; error?: string }>;
  loadFavoriteVendors: (userId: string) => Promise<void>;

  // Reviews & Ratings
  loadVendorReviews: (vendorId: string) => Promise<void>;
  addVendorReview: (review: Omit<VendorReview, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateVendorReview: (reviewId: string, updates: Partial<VendorReview>) => Promise<{ success: boolean; error?: string }>;
  deleteVendorReview: (reviewId: string) => Promise<{ success: boolean; error?: string }>;

  // Availability & Booking
  checkVendorAvailability: (vendorId: string, date: string) => Promise<{ success: boolean; available?: boolean; error?: string }>;
  bookVendor: (booking: Omit<VendorBooking, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; booking?: VendorBooking; error?: string }>;
  updateBookingStatus: (bookingId: string, status: VendorBooking['status']) => Promise<{ success: boolean; error?: string }>;
  cancelBooking: (bookingId: string) => Promise<{ success: boolean; error?: string }>;
  loadUserBookings: (userId: string) => Promise<void>;

  // Communication
  sendInquiry: (inquiry: Omit<VendorInquiry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; inquiry?: VendorInquiry; error?: string }>;
  loadUserInquiries: (userId: string) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: VendorInquiry['status']) => Promise<{ success: boolean; error?: string }>;
  replyToInquiry: (inquiryId: string, response: string) => Promise<{ success: boolean; error?: string }>;

  // Utilities
  clearError: () => void;
  calculateDistance: (location1: VendorLocation, location2: VendorLocation) => number;
}

// Real-time subscription channels (for future implementation)
// let vendorSubscription: any = null;
// let reviewSubscription: any = null;
// let bookingSubscription: any = null;

// Database vendor data interface
interface VendorData {
  id: string;
  name: string;
  category: string;
  description: string;
  location: VendorLocation;
  rating: number;
  review_count: number;
  price_range: string;
  min_price: number;
  max_price: number;
  cover_image: string;
  photos: string[];
  completed_bookings: number;
  gallery: string[];
  contact: {
    phone: string;
    email: string;
    website?: string;
  };
  features: string[];
  services: string[];
  packages: Array<{
    name: string;
    price: number;
    description: string;
    items: string[];
  }>;
  availability: Array<{
    date: string;
    timeSlots: string[];
  }>;
  is_available: boolean;
  featured: boolean;
  verified: boolean;
  business_hours: Record<string, { open: string; close: string }>;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export const useVendorStore = create<VendorState>()(
  persist(
    (set, get) => ({
      // Initial state
      vendors: [],
      favoriteVendors: [],
      reviews: [],
      bookings: [],
      inquiries: [],
      loading: false,
      error: null,

      // Vendor Management
      loadVendors: async () => {
        try {
          set({ loading: true, error: null });

          const { data: vendorData, error } = await supabase
            .from('vendors')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return;
          }

          if (vendorData) {
            const transformedVendors = (vendorData as VendorData[]).map(v => ({
              id: v.id,
              name: v.name,
              category: v.category,
              description: v.description,
              location: v.location,
              rating: v.rating,
              reviewCount: v.review_count,
              priceRange: v.price_range,
              minPrice: v.min_price,
              maxPrice: v.max_price,
              coverImage: v.cover_image,
              photos: v.photos || [],
              completedBookings: v.completed_bookings,
              gallery: v.gallery || [],
              contact: v.contact,
              features: v.features || [],
              services: v.services || [],
              packages: v.packages || [],
              availability: v.availability || [],
              isAvailable: v.is_available,
              featured: v.featured,
              verified: v.verified,
              businessHours: v.business_hours,
              userId: v.user_id,
              createdAt: v.created_at,
              updatedAt: v.updated_at,
            }));

            const validatedVendors = transformedVendors.map(v => VendorSchema.parse(v));
            set({ vendors: validatedVendors, loading: false });
          }
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
        }
      },

      createVendor: async (vendorData) => {
        try {
          set({ loading: true, error: null });

          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            set({ error: 'User not authenticated', loading: false });
            return { success: false, error: 'User not authenticated' };
          }

          const validatedVendor = VendorSchema.parse({
            ...vendorData,
            id: 'temp', // Will be replaced by database
            userId: user.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

          const { data, error } = await supabase
            .from('vendors')
            .insert({
              name: validatedVendor.name,
              category: validatedVendor.category,
              description: validatedVendor.description,
              location: validatedVendor.location,
              rating: validatedVendor.rating,
              review_count: validatedVendor.reviewCount,
              price_range: validatedVendor.priceRange,
              min_price: validatedVendor.minPrice,
              max_price: validatedVendor.maxPrice,
              cover_image: validatedVendor.coverImage,
              photos: validatedVendor.photos,
              completed_bookings: validatedVendor.completedBookings,
              gallery: validatedVendor.gallery,
              contact: validatedVendor.contact,
              features: validatedVendor.features,
              services: validatedVendor.services,
              packages: validatedVendor.packages,
              availability: validatedVendor.availability || [],
              is_available: validatedVendor.isAvailable,
              featured: validatedVendor.featured,
              verified: validatedVendor.verified,
              business_hours: validatedVendor.businessHours,
              user_id: user.id,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          if (data) {
            const newVendor: Vendor = {
              id: data.id,
              name: data.name,
              category: data.category,
              description: data.description,
              location: data.location,
              rating: data.rating,
              reviewCount: data.review_count,
              priceRange: data.price_range,
              minPrice: data.min_price,
              maxPrice: data.max_price,
              coverImage: data.cover_image,
              photos: data.photos || [],
              completedBookings: data.completed_bookings,
              gallery: data.gallery || [],
              contact: data.contact,
              features: data.features || [],
              services: data.services || [],
              packages: data.packages || [],
              availability: data.availability || [],
              isAvailable: data.is_available,
              featured: data.featured,
              verified: data.verified,
              businessHours: data.business_hours,
              userId: data.user_id,
              createdAt: data.created_at,
              updatedAt: data.updated_at,
            };

            set((state) => ({
              vendors: [...state.vendors, newVendor],
              loading: false
            }));

            return { success: true, vendor: newVendor };
          }

          set({ loading: false });
          return { success: false, error: 'Failed to create vendor' };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      updateVendor: async (vendorId: string, updates: Partial<Vendor>) => {
        try {
          set({ loading: true, error: null });

          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            set({ error: 'User not authenticated', loading: false });
            return { success: false, error: 'User not authenticated' };
          }

          // Transform updates to database format
          const updateData: any = {
            updated_at: new Date().toISOString(),
          };

          if (updates.name) updateData.name = updates.name;
          if (updates.category) updateData.category = updates.category;
          if (updates.description) updateData.description = updates.description;
          if (updates.location) updateData.location = updates.location;
          if (updates.priceRange) updateData.price_range = updates.priceRange;
          if (updates.minPrice !== undefined) updateData.min_price = updates.minPrice;
          if (updates.maxPrice !== undefined) updateData.max_price = updates.maxPrice;
          if (updates.coverImage) updateData.cover_image = updates.coverImage;
          if (updates.photos) updateData.photos = updates.photos;
          if (updates.gallery) updateData.gallery = updates.gallery;
          if (updates.contact) updateData.contact = updates.contact;
          if (updates.features) updateData.features = updates.features;
          if (updates.services) updateData.services = updates.services;
          if (updates.packages) updateData.packages = updates.packages;
          if (updates.availability) updateData.availability = updates.availability;
          if (updates.isAvailable !== undefined) updateData.is_available = updates.isAvailable;
          if (updates.featured !== undefined) updateData.featured = updates.featured;
          if (updates.verified !== undefined) updateData.verified = updates.verified;
          if (updates.businessHours) updateData.business_hours = updates.businessHours;

          const { error } = await supabase
            .from('vendors')
            .update(updateData)
            .eq('id', vendorId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          // Update local state
          set((state) => ({
            vendors: state.vendors.map((vendor) =>
              vendor.id === vendorId ? { ...vendor, ...updates } : vendor
            ),
            loading: false
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      deleteVendor: async (vendorId: string) => {
        try {
          set({ loading: true, error: null });

          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            set({ error: 'User not authenticated', loading: false });
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendors')
            .delete()
            .eq('id', vendorId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          // Update local state
          set((state) => ({
            vendors: state.vendors.filter((vendor) => vendor.id !== vendorId),
            loading: false
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      getVendorById: (vendorId: string) => {
        const vendors = get().vendors;
        return vendors.find(vendor => vendor.id === vendorId) || null;
      },

      clearError: () => {
        set({ error: null });
      },

      calculateDistance: (location1: VendorLocation, location2: VendorLocation) => {
        if (!location1.latitude || !location1.longitude || !location2.latitude || !location2.longitude) {
          return 0;
        }

        const R = 6371; // Earth's radius in kilometers
        const dLat = (location2.latitude - location1.latitude) * Math.PI / 180;
        const dLon = (location2.longitude - location1.longitude) * Math.PI / 180;
        const a =
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(location1.latitude * Math.PI / 180) * Math.cos(location2.latitude * Math.PI / 180) *
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // Distance in kilometers
      },

      // Search & Filtering Implementation
      searchVendors: async (filters: VendorSearchFilters) => {
        try {
          const validatedFilters = VendorSearchFiltersSchema.parse(filters);
          set({ loading: true, error: null });

          let queryBuilder = supabase
            .from('vendors')
            .select('*');

          // Apply text search
          if (validatedFilters.query) {
            queryBuilder = queryBuilder.or(`name.ilike.%${validatedFilters.query}%,description.ilike.%${validatedFilters.query}%`);
          }

          // Apply category filter
          if (validatedFilters.category) {
            queryBuilder = queryBuilder.eq('category', validatedFilters.category);
          }

          // Apply price range filter
          if (validatedFilters.priceRange) {
            if (validatedFilters.priceRange.min) {
              queryBuilder = queryBuilder.gte('min_price', validatedFilters.priceRange.min);
            }
            if (validatedFilters.priceRange.max) {
              queryBuilder = queryBuilder.lte('max_price', validatedFilters.priceRange.max);
            }
          }

          // Apply rating filter
          if (validatedFilters.rating) {
            queryBuilder = queryBuilder.gte('rating', validatedFilters.rating);
          }

          // Apply availability filter
          if (validatedFilters.availability?.isAvailable !== undefined) {
            queryBuilder = queryBuilder.eq('is_available', validatedFilters.availability.isAvailable);
          }

          // Apply verified filter
          if (validatedFilters.verified !== undefined) {
            queryBuilder = queryBuilder.eq('verified', validatedFilters.verified);
          }

          // Apply sorting
          if (validatedFilters.sortBy) {
            const column = validatedFilters.sortBy === 'price' ? 'min_price' : validatedFilters.sortBy;
            queryBuilder = queryBuilder.order(column, {
              ascending: validatedFilters.sortOrder === 'asc'
            });
          }

          // Apply pagination
          if (validatedFilters.limit) {
            queryBuilder = queryBuilder.limit(validatedFilters.limit);
          }
          if (validatedFilters.offset) {
            queryBuilder = queryBuilder.range(validatedFilters.offset,
              (validatedFilters.offset + (validatedFilters.limit || 10)) - 1);
          }

          const { data: vendorData, error } = await queryBuilder;

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          if (vendorData) {
            const transformedVendors = vendorData.map((v: any) => ({
              id: v.id,
              name: v.name,
              category: v.category,
              description: v.description,
              location: v.location,
              rating: v.rating,
              reviewCount: v.review_count,
              priceRange: v.price_range,
              minPrice: v.min_price,
              maxPrice: v.max_price,
              coverImage: v.cover_image,
              photos: v.photos || [],
              completedBookings: v.completed_bookings,
              gallery: v.gallery || [],
              contact: v.contact,
              features: v.features || [],
              services: v.services || [],
              packages: v.packages || [],
              availability: v.availability || [],
              isAvailable: v.is_available,
              featured: v.featured,
              verified: v.verified,
              businessHours: v.business_hours,
              userId: v.user_id,
              createdAt: v.created_at,
              updatedAt: v.updated_at,
            }));

            const validatedVendors = transformedVendors.map(v => VendorSchema.parse(v));
            set({ loading: false });
            return { success: true, vendors: validatedVendors };
          }

          set({ loading: false });
          return { success: true, vendors: [] };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      searchVendorsByLocation: async (location: VendorLocation, radius: number) => {
        try {
          if (!location.latitude || !location.longitude) {
            return { success: false, error: 'Location coordinates required' };
          }

          set({ loading: true, error: null });

          // Get all vendors first, then filter by distance
          const { data: vendorData, error } = await supabase
            .from('vendors')
            .select('*');

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          if (vendorData) {
            const filteredVendors = vendorData
              .filter((v: any) => {
                if (!v.location?.latitude || !v.location?.longitude) return false;
                const distance = get().calculateDistance(location, v.location);
                return distance <= radius;
              })
              .map((v: any) => ({
                id: v.id,
                name: v.name,
                category: v.category,
                description: v.description,
                location: v.location,
                rating: v.rating,
                reviewCount: v.review_count,
                priceRange: v.price_range,
                minPrice: v.min_price,
                maxPrice: v.max_price,
                coverImage: v.cover_image,
                photos: v.photos || [],
                completedBookings: v.completed_bookings,
                gallery: v.gallery || [],
                contact: v.contact,
                features: v.features || [],
                services: v.services || [],
                packages: v.packages || [],
                availability: v.availability || [],
                isAvailable: v.is_available,
                featured: v.featured,
                verified: v.verified,
                businessHours: v.business_hours,
                userId: v.user_id,
                createdAt: v.created_at,
                updatedAt: v.updated_at,
              }));

            const validatedVendors = filteredVendors.map(v => VendorSchema.parse(v));
            set({ loading: false });
            return { success: true, vendors: validatedVendors };
          }

          set({ loading: false });
          return { success: true, vendors: [] };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      filterVendorsByPrice: async (minPrice: number, maxPrice: number) => {
        return get().searchVendors({
          priceRange: { min: minPrice, max: maxPrice }
        });
      },

      filterVendorsByRating: async (minRating: number) => {
        return get().searchVendors({
          rating: minRating
        });
      },

      sortVendors: (vendors: Vendor[], sortBy: 'rating' | 'price' | 'distance' | 'popularity', order: 'asc' | 'desc') => {
        const sorted = [...vendors].sort((a, b) => {
          let aValue: number, bValue: number;

          switch (sortBy) {
            case 'rating':
              aValue = a.rating;
              bValue = b.rating;
              break;
            case 'price':
              aValue = a.minPrice || 0;
              bValue = b.minPrice || 0;
              break;
            case 'popularity':
              aValue = a.completedBookings;
              bValue = b.completedBookings;
              break;
            case 'distance':
              // This would need user location to calculate
              aValue = 0;
              bValue = 0;
              break;
            default:
              return 0;
          }

          return order === 'asc' ? aValue - bValue : bValue - aValue;
        });

        return sorted;
      },

      toggleFavoriteVendor: async (vendorId: string) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const currentFavorites = get().favoriteVendors;
          const isFavorite = currentFavorites.includes(vendorId);

          if (isFavorite) {
            // Remove from favorites
            const { error } = await supabase
              .from('favorite_vendors')
              .delete()
              .eq('user_id', user.id)
              .eq('vendor_id', vendorId);

            if (error) {
              const errorMessage = handleSupabaseError(error);
              return { success: false, error: errorMessage };
            }

            set({
              favoriteVendors: currentFavorites.filter(id => id !== vendorId)
            });
          } else {
            // Add to favorites
            const { error } = await supabase
              .from('favorite_vendors')
              .insert({
                user_id: user.id,
                vendor_id: vendorId,
                created_at: new Date().toISOString(),
              });

            if (error) {
              const errorMessage = handleSupabaseError(error);
              return { success: false, error: errorMessage };
            }

            set({
              favoriteVendors: [...currentFavorites, vendorId]
            });
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      loadFavoriteVendors: async (userId: string) => {
        try {
          const { data: favoriteData, error } = await supabase
            .from('favorite_vendors')
            .select('vendor_id')
            .eq('user_id', userId);

          if (error) {
            console.warn('Failed to load favorite vendors:', error);
            return;
          }

          if (favoriteData) {
            const favoriteIds = favoriteData.map(fav => fav.vendor_id);
            set({ favoriteVendors: favoriteIds });
          }
        } catch (error) {
          console.warn('Error loading favorite vendors:', error);
        }
      },
      // Review Management Implementation
      loadVendorReviews: async (vendorId: string) => {
        try {
          const { data: reviewData, error } = await supabase
            .from('vendor_reviews')
            .select('*')
            .eq('vendor_id', vendorId)
            .order('created_at', { ascending: false });

          if (error) {
            console.warn('Failed to load vendor reviews:', error);
            return;
          }

          if (reviewData) {
            const reviews: VendorReview[] = reviewData.map((r: any) => ({
              id: r.id,
              vendorId: r.vendor_id,
              userId: r.user_id,
              userName: r.user_name,
              rating: r.rating,
              comment: r.comment,
              photos: r.photos || [],
              createdAt: r.created_at,
              updatedAt: r.updated_at,
            }));

            set({ reviews });
          }
        } catch (error) {
          console.warn('Error loading vendor reviews:', error);
        }
      },

      addVendorReview: async (review) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendor_reviews')
            .insert({
              vendor_id: review.vendorId,
              user_id: user.id,
              user_name: review.userName,
              rating: review.rating,
              comment: review.comment,
              photos: review.photos || [],
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      updateVendorReview: async (reviewId: string, updates) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendor_reviews')
            .update({
              ...updates,
              updated_at: new Date().toISOString(),
            })
            .eq('id', reviewId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      deleteVendorReview: async (reviewId: string) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendor_reviews')
            .delete()
            .eq('id', reviewId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      // Booking Management Implementation
      checkVendorAvailability: async (vendorId: string, date: string) => {
        try {
          const { data: bookingData, error } = await supabase
            .from('vendor_bookings')
            .select('id')
            .eq('vendor_id', vendorId)
            .eq('event_date', date)
            .eq('status', 'confirmed');

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          const available = !bookingData || bookingData.length === 0;
          return { success: true, available };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      bookVendor: async (booking) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { data, error } = await supabase
            .from('vendor_bookings')
            .insert({
              vendor_id: booking.vendorId,
              user_id: user.id,
              event_date: booking.eventDate,
              event_type: booking.eventType,
              package_id: booking.packageId,
              custom_requirements: booking.customRequirements,
              total_amount: booking.totalAmount,
              advance_amount: booking.advanceAmount,
              status: booking.status,
              payment_status: booking.paymentStatus,
              booking_date: booking.bookingDate,
              notes: booking.notes,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          if (data) {
            const newBooking: VendorBooking = {
              id: data.id,
              vendorId: data.vendor_id,
              userId: data.user_id,
              eventDate: data.event_date,
              eventType: data.event_type,
              packageId: data.package_id,
              customRequirements: data.custom_requirements,
              totalAmount: data.total_amount,
              advanceAmount: data.advance_amount,
              status: data.status,
              paymentStatus: data.payment_status,
              bookingDate: data.booking_date,
              notes: data.notes,
              createdAt: data.created_at,
              updatedAt: data.updated_at,
            };

            set((state) => ({
              bookings: [...state.bookings, newBooking]
            }));

            return { success: true, booking: newBooking };
          }

          return { success: false, error: 'Failed to create booking' };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      updateBookingStatus: async (bookingId: string, status) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendor_bookings')
            .update({
              status,
              updated_at: new Date().toISOString(),
            })
            .eq('id', bookingId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      cancelBooking: async (bookingId: string) => {
        return get().updateBookingStatus(bookingId, 'cancelled');
      },

      loadUserBookings: async (userId: string) => {
        try {
          const { data: bookingData, error } = await supabase
            .from('vendor_bookings')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

          if (error) {
            console.warn('Failed to load user bookings:', error);
            return;
          }

          if (bookingData) {
            const bookings: VendorBooking[] = bookingData.map((b: any) => ({
              id: b.id,
              vendorId: b.vendor_id,
              userId: b.user_id,
              eventDate: b.event_date,
              eventType: b.event_type,
              packageId: b.package_id,
              customRequirements: b.custom_requirements,
              totalAmount: b.total_amount,
              advanceAmount: b.advance_amount,
              status: b.status,
              paymentStatus: b.payment_status,
              bookingDate: b.booking_date,
              notes: b.notes,
              createdAt: b.created_at,
              updatedAt: b.updated_at,
            }));

            set({ bookings });
          }
        } catch (error) {
          console.warn('Error loading user bookings:', error);
        }
      },

      // Communication Implementation
      sendInquiry: async (inquiry) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { data, error } = await supabase
            .from('vendor_inquiries')
            .insert({
              vendor_id: inquiry.vendorId,
              user_id: user.id,
              user_name: inquiry.userName,
              user_email: inquiry.userEmail,
              user_phone: inquiry.userPhone,
              subject: inquiry.subject,
              message: inquiry.message,
              event_date: inquiry.eventDate,
              event_type: inquiry.eventType,
              budget: inquiry.budget,
              status: inquiry.status,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          if (data) {
            const newInquiry: VendorInquiry = {
              id: data.id,
              vendorId: data.vendor_id,
              userId: data.user_id,
              userName: data.user_name,
              userEmail: data.user_email,
              userPhone: data.user_phone,
              subject: data.subject,
              message: data.message,
              eventDate: data.event_date,
              eventType: data.event_type,
              budget: data.budget,
              status: data.status,
              vendorResponse: data.vendor_response,
              responseDate: data.response_date,
              createdAt: data.created_at,
              updatedAt: data.updated_at,
            };

            set((state) => ({
              inquiries: [...state.inquiries, newInquiry]
            }));

            return { success: true, inquiry: newInquiry };
          }

          return { success: false, error: 'Failed to send inquiry' };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      loadUserInquiries: async (userId: string) => {
        try {
          const { data: inquiryData, error } = await supabase
            .from('vendor_inquiries')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

          if (error) {
            console.warn('Failed to load user inquiries:', error);
            return;
          }

          if (inquiryData) {
            const inquiries: VendorInquiry[] = inquiryData.map((i: any) => ({
              id: i.id,
              vendorId: i.vendor_id,
              userId: i.user_id,
              userName: i.user_name,
              userEmail: i.user_email,
              userPhone: i.user_phone,
              subject: i.subject,
              message: i.message,
              eventDate: i.event_date,
              eventType: i.event_type,
              budget: i.budget,
              status: i.status,
              vendorResponse: i.vendor_response,
              responseDate: i.response_date,
              createdAt: i.created_at,
              updatedAt: i.updated_at,
            }));

            set({ inquiries });
          }
        } catch (error) {
          console.warn('Error loading user inquiries:', error);
        }
      },

      updateInquiryStatus: async (inquiryId: string, status) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('vendor_inquiries')
            .update({
              status,
              updated_at: new Date().toISOString(),
            })
            .eq('id', inquiryId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      replyToInquiry: async (inquiryId: string, response: string) => {
        try {
          const { error } = await supabase
            .from('vendor_inquiries')
            .update({
              vendor_response: response,
              response_date: new Date().toISOString(),
              status: 'replied',
              updated_at: new Date().toISOString(),
            })
            .eq('id', inquiryId);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },
    }),
    {
      name: "vendor-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        favoriteVendors: state.favoriteVendors,
      }),
    }
  )
);


