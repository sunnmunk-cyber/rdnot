import { create } from 'zustand';
import { Profile, MatchData, SearchFilters } from '../types';
import { mockMatches } from '../mocks/profiles';

interface AppState {
  currentUser: Profile | null;
  matches: MatchData[];
  likedProfiles: string[];
  passedProfiles: string[];
  favoritedProfiles: string[];
  searchFilters: SearchFilters;
  activeFilterType: 'all' | 'ai' | 'mutual' | 'recent' | 'premium';
  
  setCurrentUser: (user: Profile | null) => void;
  likeProfile: (profileId: string) => void;
  passProfile: (profileId: string) => void;
  favoriteProfile: (profileId: string) => void;
  setSearchFilters: (filters: Partial<SearchFilters>) => void;
  resetSearchFilters: () => void;
  setActiveFilterType: (type: 'all' | 'ai' | 'mutual' | 'recent' | 'premium') => void;
  getFilteredMatches: () => MatchData[];
}

const defaultFilters: SearchFilters = {
  ageRange: { min: 21, max: 35 },
  heightRange: { min: "4'6\"", max: "6'6\"" },
  education: [],
  occupation: [],
  location: {
    cities: [],
    states: [],
    countries: [],
  },
  caste: [],
  gotra: [],
  motherTongue: [],
  diet: [],
  drinking: [],
  smoking: [],
  familyType: [],
  familyStatus: [],
  horoscope: {
    rashi: [],
    manglik: [],
  },
  income: { min: 'No Preference', max: 'No Preference' },
  maritalStatus: [],
  hasPhoto: false,
  hasHoroscope: false,
  isVerified: false,
  isOnline: false,
};

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  matches: mockMatches,
  likedProfiles: [],
  passedProfiles: [],
  favoritedProfiles: [],
  searchFilters: defaultFilters,
  activeFilterType: 'all',

  setCurrentUser: (user) => set({ currentUser: user }),

  likeProfile: (profileId) =>
    set((state) => ({
      likedProfiles: [...state.likedProfiles, profileId],
    })),

  passProfile: (profileId) =>
    set((state) => ({
      passedProfiles: [...state.passedProfiles, profileId],
    })),

  favoriteProfile: (profileId) =>
    set((state) => {
      const isFavorited = state.favoritedProfiles.includes(profileId);
      return {
        favoritedProfiles: isFavorited
          ? state.favoritedProfiles.filter((id) => id !== profileId)
          : [...state.favoritedProfiles, profileId],
      };
    }),

  setSearchFilters: (filters) =>
    set((state) => ({
      searchFilters: { ...state.searchFilters, ...filters },
    })),

  resetSearchFilters: () => set({ searchFilters: defaultFilters }),

  setActiveFilterType: (type) => set({ activeFilterType: type }),

  getFilteredMatches: () => {
    const state = get();
    let filtered = state.matches;

    switch (state.activeFilterType) {
      case 'ai':
        filtered = filtered.filter((m) => m.matchScore >= 85);
        break;
      case 'mutual':
        filtered = filtered.filter((m) => m.isMutual);
        break;
      case 'recent':
        filtered = filtered.sort(
          (a, b) => b.matchedAt.getTime() - a.matchedAt.getTime()
        );
        break;
      case 'premium':
        filtered = filtered.filter((m) => m.profile.isPremium);
        break;
    }

    const filters = state.searchFilters;
    
    filtered = filtered.filter((match) => {
      const profile = match.profile;
      
      if (profile.age < filters.ageRange.min || profile.age > filters.ageRange.max) {
        return false;
      }
      
      if (filters.education.length > 0 && !filters.education.includes(profile.education)) {
        return false;
      }
      
      if (filters.occupation.length > 0 && !filters.occupation.includes(profile.occupation)) {
        return false;
      }
      
      if (filters.location.cities.length > 0 && !filters.location.cities.includes(profile.city)) {
        return false;
      }
      
      if (filters.location.states.length > 0 && !filters.location.states.includes(profile.state)) {
        return false;
      }
      
      if (filters.caste.length > 0 && !filters.caste.includes(profile.caste)) {
        return false;
      }
      
      if (filters.diet.length > 0 && !filters.diet.includes(profile.diet)) {
        return false;
      }
      
      if (filters.hasPhoto && profile.images.length === 0) {
        return false;
      }
      
      if (filters.isVerified && !profile.isVerified) {
        return false;
      }
      
      if (filters.isOnline && !profile.isOnline) {
        return false;
      }
      
      return true;
    });

    return filtered;
  },
}));
