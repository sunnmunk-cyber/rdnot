import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase, handleSupabaseError } from '@/config/supabase';
import { TESTING_MODE, testingLog, simulateAsync } from '@/config/testing';
import { vendors } from "@/mocks/vendors";
import { checklistItems as mockChecklistItems } from '@/mocks/checklist';
import { budgetItems } from "@/mocks/budget";
import {
  VendorSchema,
  ChecklistItemSchema,
  BudgetItemSchema,
  BudgetExpenseSchema,
  WeddingDetailsSchema,
  type Vendor,
  type ChecklistItem,
  type BudgetItem,
  type BudgetExpense,
  type WeddingDetails
} from "@/schemas/wedding";

export type ExpenseId = `e${number}`;

interface WeddingState {
  // Store state
  isInitialized: boolean;
  loading: boolean;
  error: string | null;

  // Wedding details
  weddingDetails: WeddingDetails | null;

  // Vendors
  vendors: Vendor[];
  favoriteVendors: string[];

  // Articles
  favoriteArticles: string[];

  // Checklist
  checklistItems: ChecklistItem[];

  // Budget
  budgetItems: BudgetItem[];

  // Actions - Core
  initialize: (userId?: string) => Promise<void>;
  clearError: () => void;

  // Actions - Wedding Details
  setWeddingDetails: (details: Omit<WeddingDetails, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateProfileImage: (imageUrl: string) => Promise<{ success: boolean; error?: string }>;

  // Actions - Vendors
  loadVendors: () => Promise<void>;
  toggleFavoriteVendor: (vendorId: string) => Promise<{ success: boolean; error?: string }>;
  searchVendors: (query: string, category?: string) => Promise<{ success: boolean; vendors?: Vendor[]; error?: string }>;
  loadFavoriteVendors: (userId: string) => Promise<void>;

  // Actions - Articles
  toggleFavoriteArticle: (articleId: string) => Promise<{ success: boolean; error?: string }>;
  loadFavoriteArticles: (userId: string) => Promise<void>;

  // Actions - Checklist
  loadChecklistItems: (userId: string) => Promise<void>;
  updateChecklistItem: (itemId: string, completed: boolean) => Promise<{ success: boolean; error?: string }>;
  addChecklistItem: (item: Omit<ChecklistItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  deleteChecklistItem: (itemId: string) => Promise<{ success: boolean; error?: string }>;

  // Actions - Budget
  loadBudgetItems: (userId: string) => Promise<void>;
  updateBudgetItem: (itemId: string, estimated: number) => Promise<{ success: boolean; error?: string }>;
  addBudgetExpense: (budgetItemId: string, expense: Omit<BudgetExpense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  deleteBudgetExpense: (expenseId: string, budgetItemId: string) => Promise<{ success: boolean; error?: string }>;
  addBudgetCategory: (category: Omit<BudgetItem, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'items'>) => Promise<{ success: boolean; error?: string }>;

  // Real-time subscriptions
  subscribeToChanges: (userId: string) => void;
  unsubscribeFromChanges: () => void;
}

// Real-time subscription channels
// Replace the any type with proper RealtimeChannel type
let checklistSubscription: ReturnType<typeof supabase.channel> | null = null;
let budgetSubscription: ReturnType<typeof supabase.channel> | null = null;
let vendorSubscription: ReturnType<typeof supabase.channel> | null = null;

export const useWeddingStore = create<WeddingState>()(
  persist(
    (set, get) => ({
      // Store state
      isInitialized: false,
      loading: false,
      error: null,

      // Initial state
      weddingDetails: null,
      vendors: [],
      favoriteVendors: [],
      favoriteArticles: [],
      checklistItems: [],
      budgetItems: [],

      // Core Actions
      initialize: async (userId?: string) => {
        try {
          set({ loading: true, error: null });

          // Use mock user ID if no user provided (for demo purposes)
          const effectiveUserId = userId || 'demo-user-123';

          // Load user-specific data from Supabase
          await Promise.all([
            get().loadVendors(),
            get().loadChecklistItems(effectiveUserId),
            get().loadBudgetItems(effectiveUserId),
            get().loadFavoriteVendors(effectiveUserId),
            get().loadFavoriteArticles(effectiveUserId),
          ]);

          // Load wedding details
          const { data: weddingData, error: weddingError } = await supabase
            .from('wedding_details')
            .select('*')
            .eq('user_id', effectiveUserId)
            .single();

            if (weddingData && !weddingError) {
              const weddingDetails: WeddingDetails = {
                id: weddingData.id,
                coupleName: weddingData.couple_name,
                weddingDate: weddingData.wedding_date,
                weddingLocation: weddingData.wedding_location,
                totalBudget: weddingData.total_budget,
                profileImageUrl: weddingData.profile_image_url,
              };

              const validatedDetails = WeddingDetailsSchema.parse(weddingDetails);
              set({ weddingDetails: validatedDetails });
            }

          // Subscribe to real-time changes
          get().subscribeToChanges(effectiveUserId);

          if (!userId) {
            // Load default mock data for demo when no specific user
            set({
              vendors: vendors,
              checklistItems: mockChecklistItems,
              budgetItems: budgetItems,
            });
          }

          set({ isInitialized: true, loading: false });
        } catch (error) {
          console.error('Wedding store initialization error:', error);
          set({
            error: handleSupabaseError(error),
            loading: false,
            isInitialized: true
          });
        }
      },

      clearError: () => {
        set({ error: null });
      },

      // Wedding Details Actions
      setWeddingDetails: async (details) => {
        try {
          const validatedDetails = WeddingDetailsSchema.parse(details);
          set({ loading: true, error: null });

          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            set({ error: 'User not authenticated', loading: false });
            return { success: false, error: 'User not authenticated' };
          }

          // Check if wedding details already exist
          const { data: existingDetails } = await supabase
            .from('wedding_details')
            .select('id')
            .eq('user_id', user.id)
            .single();

          let result;
          if (existingDetails) {
            // Update existing details
            result = await supabase
              .from('wedding_details')
              .update({
                couple_name: validatedDetails.coupleName,
                wedding_date: validatedDetails.weddingDate,
                wedding_location: validatedDetails.weddingLocation,
                total_budget: validatedDetails.totalBudget,
                profile_image_url: validatedDetails.profileImageUrl,
                updated_at: new Date().toISOString(),
              })
              .eq('user_id', user.id);
          } else {
            // Insert new details
            result = await supabase
              .from('wedding_details')
              .insert({
                couple_name: validatedDetails.coupleName,
                wedding_date: validatedDetails.weddingDate,
                wedding_location: validatedDetails.weddingLocation,
                total_budget: validatedDetails.totalBudget,
                profile_image_url: validatedDetails.profileImageUrl,
                user_id: user.id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
          }

          if (result.error) {
            const errorMessage = handleSupabaseError(result.error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          set({ weddingDetails: validatedDetails, loading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      updateProfileImage: async (imageUrl: string) => {
        try {
          // In testing mode, just update local state
          if (TESTING_MODE) {
            // Update local state only
            const currentDetails = get().weddingDetails;
            if (currentDetails) {
              set({
                weddingDetails: {
                  ...currentDetails,
                  profileImageUrl: imageUrl
                }
              });
            }

            testingLog('Profile image updated locally:', imageUrl);
            return await simulateAsync({ success: true });
          }

          // Production mode with real Supabase
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          // Update profile image in profiles table
          const { error } = await supabase
            .from('profiles')
            .update({
              profile_image_url: imageUrl,
              updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          // Update local state if wedding details exist
          const currentDetails = get().weddingDetails;
          if (currentDetails) {
            set({
              weddingDetails: {
                ...currentDetails,
                profileImageUrl: imageUrl
              }
            });
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      // Vendor Actions
      loadVendors: async () => {
        try {
          // Load vendors from database (fallback to mock data)
          const { data: vendorData, error } = await supabase
            .from('vendors')
            .select('*')
            .eq('featured', true);

          if (error) {
            console.warn('Failed to load vendors from database, using mock data:', error);
            set({ vendors: vendors });
          } else if (vendorData && vendorData.length > 0) {
            // Transform database data to match our schema
            const transformedVendors = vendorData.map((v: any) => ({
              id: v.id,
              name: v.name,
              category: v.category,
              description: v.description,
              location: v.location,
              rating: v.rating,
              reviewCount: v.review_count,
              priceRange: v.price_range,
              coverImage: v.cover_image,
              photos: v.photos || [],
              completedBookings: v.completed_bookings,
              gallery: v.gallery || [],
              contact: v.contact,
              features: v.features || [],
              services: v.services || [],
              packages: v.packages || [],
              availability: v.availability,
              featured: v.featured,
            }));

            const validatedVendors = transformedVendors.map(v => VendorSchema.parse(v));
            set({ vendors: validatedVendors });
          } else {
            // Use mock data if no vendors in database
            set({ vendors: vendors });
          }
        } catch (error) {
          console.warn('Error loading vendors:', error);
          set({ vendors: vendors });
        }
      },

      toggleFavoriteVendor: async (vendorId: string) => {
        try {
          // Use local storage for demo (no Supabase required)
          const currentFavorites = get().favoriteVendors;
          const isFavorite = currentFavorites.includes(vendorId);

          let newFavorites;
          if (isFavorite) {
            // Remove from favorites
            newFavorites = currentFavorites.filter(id => id !== vendorId);
          } else {
            // Add to favorites
            newFavorites = [...currentFavorites, vendorId];
          }

          // Update state immediately
          set({ favoriteVendors: newFavorites });

          // Save to localStorage for persistence
          if (typeof window !== 'undefined') {
            localStorage.setItem('wedding-favorites', JSON.stringify(newFavorites));
          }

          console.log('Favorites updated:', newFavorites);
          return { success: true };
        } catch (error) {
          console.error('Error toggling favorite:', error);
          return { success: false, error: 'Failed to update favorites' };
        }
      },

      searchVendors: async (query: string, category?: string) => {
        try {
          let queryBuilder = supabase
            .from('vendors')
            .select('*');

          // Add text search
          if (query.trim()) {
            queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%,location.ilike.%${query}%`);
          }

          // Add category filter
          if (category && category !== 'All') {
            queryBuilder = queryBuilder.eq('category', category);
          }

          const { data: vendorData, error } = await queryBuilder.limit(50);

          if (error) {
            console.warn('Failed to search vendors:', error);
            // Fallback to local search in mock data
            const filteredVendors = vendors.filter(vendor => {
              const locationString = typeof vendor.location === 'string'
                ? vendor.location
                : `${vendor.location.city} ${vendor.location.state}`;

              const matchesQuery = !query.trim() ||
                vendor.name.toLowerCase().includes(query.toLowerCase()) ||
                vendor.description.toLowerCase().includes(query.toLowerCase()) ||
                locationString.toLowerCase().includes(query.toLowerCase());

              const matchesCategory = !category || category === 'All' || vendor.category === category;

              return matchesQuery && matchesCategory;
            });

            return { success: true, vendors: filteredVendors };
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
              coverImage: v.cover_image,
              photos: v.photos || [],
              completedBookings: v.completed_bookings,
              gallery: v.gallery || [],
              contact: v.contact,
              features: v.features || [],
              services: v.services || [],
              packages: v.packages || [],
              availability: v.availability,
              featured: v.featured,
            }));

            const validatedVendors = transformedVendors.map(v => VendorSchema.parse(v));
            return { success: true, vendors: validatedVendors };
          }

          return { success: true, vendors: [] };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      loadFavoriteVendors: async (userId: string) => {
        try {
          // Load from localStorage for demo
          if (typeof window !== 'undefined') {
            const savedFavorites = localStorage.getItem('wedding-favorites');
            if (savedFavorites) {
              const favoriteIds = JSON.parse(savedFavorites);
              set({ favoriteVendors: favoriteIds });
              console.log('Loaded favorites from localStorage:', favoriteIds);
            }
          }
        } catch (error) {
          console.warn('Error loading favorite vendors:', error);
        }
      },

      // Article Actions
      toggleFavoriteArticle: async (articleId: string) => {
        try {
          const currentFavorites = get().favoriteArticles;
          const isFavorite = currentFavorites.includes(articleId);

          let newFavorites;
          if (isFavorite) {
            // Remove from favorites
            newFavorites = currentFavorites.filter(id => id !== articleId);
          } else {
            // Add to favorites
            newFavorites = [...currentFavorites, articleId];
          }

          // Update state immediately
          set({ favoriteArticles: newFavorites });

          // Save to localStorage for persistence
          if (typeof window !== 'undefined') {
            localStorage.setItem('wedding-article-favorites', JSON.stringify(newFavorites));
          }

          console.log('Article favorites updated:', newFavorites);
          return { success: true };
        } catch (error) {
          console.error('Error toggling article favorite:', error);
          return { success: false, error: 'Failed to update article favorites' };
        }
      },

      loadFavoriteArticles: async (userId: string) => {
        try {
          // Load from localStorage for demo
          if (typeof window !== 'undefined') {
            const savedFavorites = localStorage.getItem('wedding-article-favorites');
            if (savedFavorites) {
              const favoriteIds = JSON.parse(savedFavorites);
              set({ favoriteArticles: favoriteIds });
              console.log('Loaded article favorites from localStorage:', favoriteIds);
            }
          }
        } catch (error) {
          console.warn('Error loading favorite articles:', error);
        }
      },

      // Checklist Actions
      loadChecklistItems: async (userId: string) => {
        try {
          const { data: checklistData, error } = await supabase
            .from('checklist_items')
            .select('*')
            .eq('user_id', userId)
            .order('due_date', { ascending: true });

          if (error) {
            console.warn('Failed to load checklist items:', error);
            set({ checklistItems: mockChecklistItems });
            return;
          }

          if (checklistData) {
            const transformedItems = checklistData.map((item: any) => ({
              id: item.id,
              title: item.title,
              description: item.description,
              category: item.category,
              dueDate: item.due_date,
              completed: item.completed,
              priority: item.priority,
            }));

            const validatedItems = transformedItems.map(item => ChecklistItemSchema.parse(item));
            set({ checklistItems: validatedItems });
          } else {
            set({ checklistItems: mockChecklistItems });
          }
        } catch (error) {
          console.warn('Error loading checklist items:', error);
          set({ checklistItems: mockChecklistItems });
        }
      },

      updateChecklistItem: async (itemId: string, completed: boolean) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('checklist_items')
            .update({
              completed,
              updated_at: new Date().toISOString(),
            })
            .eq('id', itemId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          // Update local state
        set((state) => ({
            checklistItems: state.checklistItems.map((item: ChecklistItem) =>
            item.id === itemId ? { ...item, completed } : item
          )
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      addChecklistItem: async (itemData) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const validatedItem = ChecklistItemSchema.parse(itemData);

          const { data, error } = await supabase
            .from('checklist_items')
            .insert({
              title: validatedItem.title,
              description: validatedItem.description,
              category: validatedItem.category,
              due_date: validatedItem.dueDate,
              completed: validatedItem.completed,
              priority: validatedItem.priority,
              user_id: user.id,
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
            const newItem: ChecklistItem = {
              id: data.id,
              title: data.title,
              description: data.description,
              category: data.category,
              dueDate: data.due_date,
              completed: data.completed,
              priority: data.priority,
            };

            set((state) => ({
              checklistItems: [...state.checklistItems, newItem]
            }));
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      deleteChecklistItem: async (itemId: string) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('checklist_items')
            .delete()
            .eq('id', itemId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          // Update local state
          set((state) => ({
            checklistItems: state.checklistItems.filter((item: ChecklistItem) => item.id !== itemId)
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      // Budget Actions
      loadBudgetItems: async (userId: string) => {
        try {
          const { data: budgetData, error } = await supabase
            .from('budget_items')
            .select(`
              *,
              budget_expenses (*)
            `)
            .eq('user_id', userId);

          if (error) {
            console.warn('Failed to load budget items:', error);
            set({ budgetItems: budgetItems });
            return;
          }

          if (budgetData && budgetData.length > 0) {
            const transformedItems = budgetData.map((item: any) => ({
              id: item.id,
              category: item.category,
              estimated: item.estimated,
              spent: item.spent,
              items: item.budget_expenses?.map((expense: any) => ({
                id: expense.id,
                name: expense.name,
                amount: expense.amount,
                date: expense.date,
                paid: expense.paid,
                vendor: expense.vendor,
                notes: expense.notes,
              })) || [],
            }));

            const validatedItems = transformedItems.map(item => BudgetItemSchema.parse(item));
            set({ budgetItems: validatedItems });
          } else {
            set({ budgetItems: budgetItems });
          }
        } catch (error) {
          console.warn('Error loading budget items:', error);
          set({ budgetItems: budgetItems });
        }
      },

      updateBudgetItem: async (itemId: string, estimated: number) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const { error } = await supabase
            .from('budget_items')
            .update({
              estimated,
              updated_at: new Date().toISOString(),
            })
            .eq('id', itemId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          // Update local state
          set((state) => ({
            budgetItems: state.budgetItems.map((item: BudgetItem) =>
              item.id === itemId ? { ...item, estimated } : item
            )
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      addBudgetExpense: async (budgetItemId: string, expenseData) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const validatedExpense = BudgetExpenseSchema.parse(expenseData);

          const { data, error } = await supabase
            .from('budget_expenses')
            .insert({
              budget_item_id: budgetItemId,
              name: validatedExpense.name,
              amount: validatedExpense.amount,
              date: validatedExpense.date,
              paid: validatedExpense.paid,
              vendor: validatedExpense.vendor,
              notes: validatedExpense.notes,
              user_id: user.id,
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
          const newExpense: BudgetExpense = {
              id: data.id,
              name: data.name,
              amount: data.amount,
              date: data.date,
              paid: data.paid,
              vendor: data.vendor,
              notes: data.notes,
            };

            // Update local state
            set((state) => ({
              budgetItems: state.budgetItems.map((item: BudgetItem) =>
                item.id === budgetItemId
                  ? {
                      ...item,
                      items: [...item.items, newExpense],
                      spent: item.spent + newExpense.amount
                    }
                  : item
              )
            }));
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      deleteBudgetExpense: async (expenseId: string, budgetItemId: string) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          // Get the expense amount before deleting
          const { data: expenseData, error: fetchError } = await supabase
            .from('budget_expenses')
            .select('amount')
            .eq('id', expenseId)
            .eq('user_id', user.id)
            .single();

          if (fetchError) {
            const errorMessage = handleSupabaseError(fetchError);
            return { success: false, error: errorMessage };
          }

          const { error } = await supabase
            .from('budget_expenses')
            .delete()
            .eq('id', expenseId)
            .eq('user_id', user.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            return { success: false, error: errorMessage };
          }

          // Update local state
          set((state) => ({
            budgetItems: state.budgetItems.map((item: BudgetItem) =>
              item.id === budgetItemId
                ? {
                    ...item,
                    items: item.items.filter((expense: BudgetExpense) => expense.id !== expenseId),
                    spent: item.spent - (expenseData?.amount || 0)
                  }
                : item
            )
          }));

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      addBudgetCategory: async (categoryData) => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) {
            return { success: false, error: 'User not authenticated' };
          }

          const validatedCategory = BudgetItemSchema.parse({
            ...categoryData,
            items: [],
            spent: 0
          });

          const { data, error } = await supabase
            .from('budget_items')
            .insert({
              category: validatedCategory.category,
              estimated: validatedCategory.estimated,
              spent: 0,
              user_id: user.id,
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
            const newCategory: BudgetItem = {
              id: data.id,
              category: data.category,
              estimated: data.estimated,
              spent: data.spent,
              items: [],
            };

        set((state) => ({
              budgetItems: [...state.budgetItems, newCategory]
            }));
          }

          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          return { success: false, error: errorMessage };
        }
      },

      // Real-time subscriptions
      subscribeToChanges: (userId: string) => {
        // Subscribe to checklist changes
        checklistSubscription = supabase
          .channel('checklist_changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'checklist_items',
              filter: `user_id=eq.${userId}`,
            },
            (payload) => {
              console.log('Checklist change received:', payload);
              get().loadChecklistItems(userId);
            }
          )
          .subscribe();

        // Subscribe to budget changes
        budgetSubscription = supabase
          .channel('budget_changes')
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'budget_items',
              filter: `user_id=eq.${userId}`,
            },
            (payload) => {
              console.log('Budget change received:', payload);
              get().loadBudgetItems(userId);
            }
          )
          .subscribe();
      },

      unsubscribeFromChanges: () => {
        if (checklistSubscription) {
          supabase.removeChannel(checklistSubscription);
          checklistSubscription = null;
        }
        if (budgetSubscription) {
          supabase.removeChannel(budgetSubscription);
          budgetSubscription = null;
        }
        if (vendorSubscription) {
          supabase.removeChannel(vendorSubscription);
          vendorSubscription = null;
        }
      },
    }),
    {
      name: "wedding-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        weddingDetails: state.weddingDetails,
        favoriteVendors: state.favoriteVendors,
        isInitialized: state.isInitialized,
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.error('Wedding store rehydration error:', error);
          }
          if (state) {
            console.log('Wedding store rehydrated successfully');
            // Don't override with mock data - let the initialize method handle data loading
          }
        };
      },
    }
  )
);

