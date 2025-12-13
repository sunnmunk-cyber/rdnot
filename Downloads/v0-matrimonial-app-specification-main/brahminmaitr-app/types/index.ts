export interface Profile {
    id: string;
    userId: string;
    name: string;
    age: number;
    city: string;
    state: string;
    country: string;
    occupation: string;
    education: string;
    images: string[];
    interests: string[];
    bio: string;
    height: string;
    caste: string;
    gotra: string;
    motherTongue: string;
    diet: string;
    drinking: string;
    smoking: string;
    maritalStatus: string;
    familyType: string;
    familyStatus: string;
    fatherOccupation: string;
    motherOccupation: string;
    siblings: string;
    rashi: string;
    nakshatra: string;
    manglik: string;
    birthTime: string;
    partnerPreferences: string;
    ageRange: { min: number; max: number };
    heightRange: { min: string; max: string };
    annualIncome: string;
    isVerified: boolean;
    isPremium: boolean;
    isOnline: boolean;
    lastSeen: Date;
    createdAt: Date;
  }
  
  export interface MatchData {
    id: string;
    userId: string;
    candidateId: string;
    profile: Profile;
    matchScore: number;
    compatibilityScore: number;
    matchedAt: Date;
    isMutual: boolean;
    sharedInterests: number;
  }
  
  export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    messageType: 'text' | 'image' | 'document' | 'location' | 'contact';
    imageUrl?: string;
    documentUrl?: string;
    documentName?: string;
    status: 'sending' | 'sent' | 'delivered' | 'read';
    isRead: boolean;
    sentAt: Date;
  }
  
  export interface Conversation {
    id: string;
    participants: string[];
    lastMessage: Message;
    unreadCount: number;
    updatedAt: Date;
  }
  
  export interface SearchFilters {
    ageRange: { min: number; max: number };
    heightRange: { min: string; max: string };
    education: string[];
    occupation: string[];
    location: {
      cities: string[];
      states: string[];
      countries: string[];
    };
    caste: string[];
    gotra: string[];
    motherTongue: string[];
    diet: string[];
    drinking: string[];
    smoking: string[];
    familyType: string[];
    familyStatus: string[];
    horoscope: {
      rashi: string[];
      manglik: string[];
    };
    income: { min: string; max: string };
    maritalStatus: string[];
    hasPhoto: boolean;
    hasHoroscope: boolean;
    isVerified: boolean;
    isOnline: boolean;
  }
  