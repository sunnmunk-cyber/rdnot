import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, handleSupabaseError } from '@/config/supabase';
import {
  UserSchema,
  SignInSchema,
  SignUpSchema,
  ResetPasswordSchema,
  UpdateProfileSchema,
  type User,
  type SignInData,
  type SignUpData,
  type ResetPasswordData,
  type UpdateProfileData
} from '@/schemas/auth';
import { Database } from '@/types/supabase';

type Profile = Database['public']['Tables']['profiles']['Row'];

// Enhanced AuthState interface with Supabase integration
interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isInitialized: boolean;

  // Core auth methods
  initialize: () => Promise<void>;
  signIn: (data: SignInData) => Promise<{ success: boolean; error?: string }>;
  signUp: (data: SignUpData) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (data: ResetPasswordData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: UpdateProfileData) => Promise<{ success: boolean; error?: string }>;

  // Utility methods
  clearError: () => void;
  refreshUser: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: true,
      error: null,
      isInitialized: false,

      initialize: async () => {
        console.log('Initializing auth store with Supabase...');
        try {
          set({ loading: true });

          // Check for existing session
          const { data: { session }, error } = await supabase.auth.getSession();

          if (error) {
            console.error('Session error:', error);
            set({ error: handleSupabaseError(error), loading: false, isInitialized: true });
            return;
          }

          // In initialize method, add session validation
          if (session?.user) {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single<Profile>(); // Add proper type assertion

            if (profileError) {
              throw profileError;
            }

            if (profile) {
              const user: User = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                weddingDate: profile.wedding_date || undefined,
                partner: profile.partner_name && profile.partner_email ? {
                  name: profile.partner_name,
                  email: profile.partner_email,
                } : undefined,
              };

              // Validate user data
              const validatedUser = UserSchema.parse(user);
              set({ user: validatedUser, loading: false, isInitialized: true });
            }
          } else {
            set({ loading: false, isInitialized: true });
          }
        } catch (error) {
          console.error('Auth store initialization error:', error);
          set({ error: handleSupabaseError(error), loading: false, isInitialized: true });
        }
      },

      signIn: async (data: SignInData) => {
        try {
          // Validate input data
          const validatedData = SignInSchema.parse(data);
          set({ loading: true, error: null });

          const { data: authData, error } = await supabase.auth.signInWithPassword({
            email: validatedData.email,
            password: validatedData.password,
          });

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          if (authData.user) {
            // Fetch user profile
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authData.user.id)
              .single();

            if (profileError) {
              const errorMessage = handleSupabaseError(profileError);
              set({ error: errorMessage, loading: false });
              return { success: false, error: errorMessage };
            }

            if (profile) {
              const user: User = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                weddingDate: profile.wedding_date || undefined,
                partner: profile.partner_name && profile.partner_email ? {
                  name: profile.partner_name,
                  email: profile.partner_email,
                } : undefined,
              };

              const validatedUser = UserSchema.parse(user);
              set({ user: validatedUser, loading: false });
              return { success: true };
            }
          }

          set({ error: 'Authentication failed', loading: false });
          return { success: false, error: 'Authentication failed' };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },

      signUp: async (data: SignUpData) => {
        try {
          // Validate input data
          const validatedData = SignUpSchema.parse(data);
          set({ loading: true, error: null });

          // Sign up with Supabase Auth
          const { data: authData, error } = await supabase.auth.signUp({
            email: validatedData.email,
            password: validatedData.password,
          });

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          if (authData.user) {
            // Create user profile in database
            const newProfile = {
              id: authData.user.id,
              email: validatedData.email,
              name: validatedData.name,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };

            const { error: profileError } = await supabase
              .from('profiles')
              .insert(newProfile);

            if (profileError) {
              const errorMessage = handleSupabaseError(profileError);
              set({ error: errorMessage, loading: false });
              return { success: false, error: errorMessage };
            }

            const user: User = {
              id: newProfile.id,
              email: newProfile.email,
              name: newProfile.name,
            };

            const validatedUser = UserSchema.parse(user);
            set({ user: validatedUser, loading: false });
            return { success: true };
          }

          set({ error: 'Authentication failed', loading: false });
          return { success: false, error: 'Authentication failed' };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },
      resetPassword: async (data: ResetPasswordData) => {
        try {
          const validatedData = ResetPasswordSchema.parse(data);
          set({ loading: true, error: null });

          const { error } = await supabase.auth.resetPasswordForEmail(validatedData.email);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          set({ loading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },
      logout: async () => {
        try {
          set({ loading: true });
          const { error } = await supabase.auth.signOut();

          if (error) {
            console.error('Logout error:', error);
            set({ error: handleSupabaseError(error), loading: false });
          } else {
            set({ user: null, loading: false, error: null });
          }
        } catch (error) {
          console.error('Logout error:', error);
          set({ error: handleSupabaseError(error), loading: false });
        }
      },
      updateProfile: async (data: UpdateProfileData) => {
        try {
          const validatedData = UpdateProfileSchema.parse(data);
          set({ loading: true, error: null });

          const currentUser = get().user;
          if (!currentUser) {
            set({ error: 'No user logged in', loading: false });
            return { success: false, error: 'No user logged in' };
          }

          // Update profile in database
          const updateData: any = {
            updated_at: new Date().toISOString(),
          };

          if (validatedData.name) updateData.name = validatedData.name;
          if (validatedData.weddingDate) updateData.wedding_date = validatedData.weddingDate;
          if (validatedData.partner) {
            updateData.partner_name = validatedData.partner.name;
            updateData.partner_email = validatedData.partner.email;
          }

          const { error } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('id', currentUser.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          // Update local state
          const updatedUser: User = {
            ...currentUser,
            ...validatedData,
          };

          const validatedUser = UserSchema.parse(updatedUser);
          set({ user: validatedUser, loading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },
      clearError: () => {
        set({ error: null });
      },
      refreshUser: async () => {
        try {
          const { data: { user }, error } = await supabase.auth.getUser();

          if (error || !user) {
            set({ user: null });
            return;
          }

          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (profileError || !profile) {
            console.error('Profile refresh error:', profileError);
            return;
          }

          const refreshedUser: User = {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            weddingDate: profile.wedding_date || undefined,
            partner: profile.partner_name && profile.partner_email ? {
              name: profile.partner_name,
              email: profile.partner_email,
            } : undefined,
          };

          const validatedUser = UserSchema.parse(refreshedUser);
          set({ user: validatedUser });
        } catch (error) {
          console.error('User refresh error:', error);
        }
      },
      changePassword: async (currentPassword: string, newPassword: string) => {
        try {
          set({ loading: true, error: null });

          const currentUser = get().user;
          if (!currentUser) {
            set({ error: 'No user logged in', loading: false });
            return { success: false, error: 'No user logged in' };
          }

          // Verify current password by attempting to sign in
          const { error: verifyError } = await supabase.auth.signInWithPassword({
            email: currentUser.email,
            password: currentPassword,
          });

          if (verifyError) {
            const errorMessage = 'Current password is incorrect';
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          // Update password
          const { error } = await supabase.auth.updateUser({
            password: newPassword,
          });

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          set({ loading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },
      deleteAccount: async () => {
        try {
          set({ loading: true, error: null });

          const currentUser = get().user;
          if (!currentUser) {
            set({ error: 'No user logged in', loading: false });
            return { success: false, error: 'No user logged in' };
          }

          // Delete user profile from database first
          const { error: profileError } = await supabase
            .from('profiles')
            .delete()
            .eq('id', currentUser.id);

          if (profileError) {
            console.warn('Failed to delete profile:', profileError);
            // Continue with auth deletion even if profile deletion fails
          }

          // Delete user from auth
          const { error } = await supabase.auth.admin.deleteUser(currentUser.id);

          if (error) {
            const errorMessage = handleSupabaseError(error);
            set({ error: errorMessage, loading: false });
            return { success: false, error: errorMessage };
          }

          // Clear local state
          set({ user: null, loading: false, error: null });
          return { success: true };
        } catch (error) {
          const errorMessage = handleSupabaseError(error);
          set({ error: errorMessage, loading: false });
          return { success: false, error: errorMessage };
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isInitialized: state.isInitialized,
      }),
    }
  )
);