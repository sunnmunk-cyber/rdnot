import { User, Post, Product, Conversation, Story, Comment } from '../types';

export const MOCK_USER: User = {
  id: 'mock-user-1',
  username: 'demo_user',
  displayName: 'Demo User',
  email: 'demo@example.com',
  avatar: 'https://i.pravatar.cc/150?u=demo',
  bio: '✨ This is a demo account | Exploring the app in offline mode',
  postsCount: 12,
  followersCount: 1234,
    followingCount: 567,
    isPrivate: 0,
    gender: 'other',
    birthday: '2000-01-01',
    region: 'Shanghai, China',
    createdAt: new Date().toISOString(),
  };

export const MOCK_USERS: User[] = [
  MOCK_USER,
  {
    id: 'mock-user-2',
    username: 'alice_wonderland',
    displayName: 'Alice W.',
    email: 'alice@example.com',
    avatar: 'https://i.pravatar.cc/150?u=alice',
    bio: 'Adventure seeker 🌍',
    postsCount: 45,
    followersCount: 2300,
    followingCount: 180,
    isPrivate: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mock-user-3',
    username: 'bob_builder',
    displayName: 'Bob B.',
    email: 'bob@example.com',
    avatar: 'https://i.pravatar.cc/150?u=bob',
    bio: 'Building dreams 🏗️',
    postsCount: 67,
    followersCount: 890,
    followingCount: 234,
    isPrivate: 0,
    createdAt: new Date().toISOString(),
  },
];

export const MOCK_POSTS: Post[] = [
  {
    id: 'post-1',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'Beautiful sunset today!',
    content: 'Beautiful sunset today! 🌅',
    imageUrl: 'https://picsum.photos/seed/post1/600/600',
    likesCount: 156,
    commentsCount: 23,
    postType: 'image',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'post-2',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'Coffee time',
    content: 'Coffee time ☕',
    imageUrl: 'https://picsum.photos/seed/post2/600/600',
    likesCount: 89,
    commentsCount: 12,
    postType: 'image',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'post-3',
    userId: 'mock-user-2',
    user: MOCK_USERS[1],
    title: 'Exploring new places!',
    content: 'Exploring new places! 🗺️',
    imageUrl: 'https://picsum.photos/seed/post3/600/600',
    likesCount: 234,
    commentsCount: 45,
    postType: 'image',
    createdAt: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: 'post-4',
    userId: 'mock-user-3',
    user: MOCK_USERS[2],
    title: 'New project update',
    content: 'New project update 🎉',
    imageUrl: 'https://picsum.photos/seed/post4/600/600',
    likesCount: 67,
    commentsCount: 8,
    postType: 'image',
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  },
  {
    id: 'post-5',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'Morning workout',
    content: 'Starting the day right 💪',
    imageUrl: 'https://picsum.photos/seed/post5/600/600',
    likesCount: 45,
    commentsCount: 7,
    postType: 'image',
    createdAt: new Date(Date.now() - 18000000).toISOString(),
  },
  {
    id: 'post-6',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'Weekend vibes',
    content: 'Relaxing weekend 🌴',
    imageUrl: 'https://picsum.photos/seed/post6/600/600',
    likesCount: 112,
    commentsCount: 15,
    postType: 'image',
    createdAt: new Date(Date.now() - 21600000).toISOString(),
  },
  {
    id: 'post-7',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'My first reel',
    content: 'Check out this cool video! 🎬',
    imageUrl: 'https://picsum.photos/seed/post7/600/600',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    likesCount: 234,
    commentsCount: 28,
    postType: 'video',
    createdAt: new Date(Date.now() - 25200000).toISOString(),
  },
  {
    id: 'post-8',
    userId: 'mock-user-1',
    user: MOCK_USER,
    title: 'Dance tutorial',
    content: 'Learn this dance move! 💃',
    imageUrl: 'https://picsum.photos/seed/post8/600/600',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    likesCount: 567,
    commentsCount: 89,
    postType: 'video',
    createdAt: new Date(Date.now() - 28800000).toISOString(),
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'product-1',
    name: 'Vintage Camera',
    description: 'Beautiful vintage camera in perfect condition',
    price: 149.99,
    images: ['https://picsum.photos/seed/prod1/400/400'],
    category: 'Electronics',
    sellerId: 'mock-user-2',
    rating: 4.5,
    reviewCount: 23,
    inStock: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'product-2',
    name: 'Handmade Jewelry',
    description: 'Unique handcrafted jewelry piece',
    price: 59.99,
    images: ['https://picsum.photos/seed/prod2/400/400'],
    category: 'Fashion',
    sellerId: 'mock-user-3',
    rating: 4.8,
    reviewCount: 45,
    inStock: true,
    createdAt: new Date().toISOString(),
  },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    user: MOCK_USERS[1],
    lastMessage: {
      id: 'msg-1',
      content: 'Hey! How are you?',
      senderId: 'mock-user-2',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    unreadCount: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'conv-2',
    user: MOCK_USERS[2],
    lastMessage: {
      id: 'msg-2',
      content: 'Check out this cool photo!',
      senderId: 'mock-user-3',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    unreadCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const MOCK_STORIES: Story[] = [
  {
    id: 'story-1',
    userId: 'mock-user-2',
    user: MOCK_USERS[1],
    mediaUrl: 'https://picsum.photos/seed/story1/400/700',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 82800000).toISOString(),
    viewerIds: [],
  },
  {
    id: 'story-2',
    userId: 'mock-user-3',
    user: MOCK_USERS[2],
    mediaUrl: 'https://picsum.photos/seed/story2/400/700',
    mediaType: 'image',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    expiresAt: new Date(Date.now() + 79200000).toISOString(),
    viewerIds: [],
  },
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    postId: 'post-1',
    userId: 'mock-user-2',
    user: MOCK_USERS[1],
    content: 'Amazing shot! 📸',
    likesCount: 5,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'comment-2',
    postId: 'post-1',
    userId: 'mock-user-3',
    user: MOCK_USERS[2],
    content: 'Love this!',
    likesCount: 3,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export interface SuggestedUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio?: string;
  followersCount: number;
  isVerified?: boolean;
  mutualFriends?: number;
  suggestionReason: 'mutual_friends' | 'similar_interests' | 'popular' | 'new_creator' | 'followed_by';
}

export const SUGGESTED_USERS: SuggestedUser[] = [
  { 
    id: 'sug-1', 
    username: 'alice_travels', 
    displayName: 'Alice Wang', 
    avatar: 'https://i.pravatar.cc/150?u=alice_travels',
    bio: 'Travel blogger ✈️ | 50+ countries',
    followersCount: 45200,
    isVerified: true,
    mutualFriends: 12,
    suggestionReason: 'mutual_friends'
  },
  { 
    id: 'sug-2', 
    username: 'chef_bobby', 
    displayName: 'Bobby Chen', 
    avatar: 'https://i.pravatar.cc/150?u=chef_bobby',
    bio: 'Home chef 🍳 | Recipe creator',
    followersCount: 23800,
    isVerified: false,
    mutualFriends: 5,
    suggestionReason: 'similar_interests'
  },
  { 
    id: 'sug-3', 
    username: 'fashionista_clara', 
    displayName: 'Clara Liu', 
    avatar: 'https://i.pravatar.cc/150?u=fashionista_clara',
    bio: 'Fashion & Style 👗 | NYC',
    followersCount: 156000,
    isVerified: true,
    mutualFriends: 0,
    suggestionReason: 'popular'
  },
  { 
    id: 'sug-4', 
    username: 'diy_diana', 
    displayName: 'Diana Park', 
    avatar: 'https://i.pravatar.cc/150?u=diy_diana',
    bio: 'DIY & Crafts 🎨 | Tutorials',
    followersCount: 8900,
    isVerified: false,
    mutualFriends: 3,
    suggestionReason: 'similar_interests'
  },
  { 
    id: 'sug-5', 
    username: 'fitness_eric', 
    displayName: 'Eric Zhang', 
    avatar: 'https://i.pravatar.cc/150?u=fitness_eric',
    bio: 'Personal trainer 💪 | Fitness tips',
    followersCount: 67500,
    isVerified: true,
    mutualFriends: 8,
    suggestionReason: 'followed_by'
  },
  { 
    id: 'sug-6', 
    username: 'beauty_fiona', 
    displayName: 'Fiona Li', 
    avatar: 'https://i.pravatar.cc/150?u=beauty_fiona',
    bio: 'Beauty & Skincare 💄',
    followersCount: 34200,
    isVerified: false,
    mutualFriends: 0,
    suggestionReason: 'popular'
  },
  { 
    id: 'sug-7', 
    username: 'tech_gary', 
    displayName: 'Gary Wu', 
    avatar: 'https://i.pravatar.cc/150?u=tech_gary',
    bio: 'Tech reviewer 📱 | Gadget lover',
    followersCount: 12400,
    isVerified: false,
    mutualFriends: 2,
    suggestionReason: 'new_creator'
  },
  { 
    id: 'sug-8', 
    username: 'pet_lover_hannah', 
    displayName: 'Hannah Kim', 
    avatar: 'https://i.pravatar.cc/150?u=pet_hannah',
    bio: 'Dog mom 🐶 | Pet care tips',
    followersCount: 19800,
    isVerified: false,
    mutualFriends: 6,
    suggestionReason: 'mutual_friends'
  },
];

const mockResponse = <T>(data: T) => ({ data });

export const mockAuthApi = {
  login: async () => mockResponse({ session: { access_token: 'mock-token' }, user: MOCK_USER }),
  register: async () => mockResponse({ session: { access_token: 'mock-token' }, user: MOCK_USER }),
  logout: async () => mockResponse({}),
  getMe: async () => mockResponse(MOCK_USER),
};

export const mockPostsApi = {
  getAll: async () => mockResponse(MOCK_POSTS),
  getById: async (id: string) => mockResponse(MOCK_POSTS.find(p => p.id === id) || MOCK_POSTS[0]),
  create: async () => mockResponse(MOCK_POSTS[0]),
  like: async () => mockResponse({ liked: true }),
  unlike: async () => mockResponse({ liked: false }),
  isLiked: async () => mockResponse({ isLiked: false }),
  save: async () => mockResponse({ saved: true }),
  unsave: async () => mockResponse({ saved: false }),
  isCollected: async () => mockResponse({ isCollected: false }),
  markInterested: async () => mockResponse({}),
  markNotInterested: async () => mockResponse({}),
  addToFavorites: async () => mockResponse({}),
  getComments: async () => mockResponse(MOCK_COMMENTS),
  addComment: async () => mockResponse(MOCK_COMMENTS[0]),
  deleteComment: async () => mockResponse({}),
  updateComment: async () => mockResponse(MOCK_COMMENTS[0]),
  getPoll: async () => mockResponse(null),
  createPoll: async () => mockResponse({}),
  getDuets: async () => mockResponse([]),
  share: async () => mockResponse({}),
  likeComment: async () => mockResponse({}),
  unlikeComment: async () => mockResponse({}),
  isCommentLiked: async () => mockResponse({ isLiked: false }),
};

export const mockUsersApi = {
  getById: async (id: string) => mockResponse(MOCK_USERS.find(u => u.id === id) || MOCK_USER),
  getByUsername: async () => mockResponse(MOCK_USER),
  follow: async () => mockResponse({ followed: true }),
  unfollow: async () => mockResponse({ followed: false }),
  isFollowing: async () => mockResponse({ isFollowing: false }),
  getPosts: async (userId?: string) => mockResponse(MOCK_POSTS.filter(p => p.userId === (userId || 'mock-user-1'))),
  updateProfile: async (data: Partial<User>) => mockResponse({ ...MOCK_USER, ...data }),
  getFollowRequests: async () => mockResponse([]),
  acceptFollowRequest: async () => mockResponse({}),
  declineFollowRequest: async () => mockResponse({}),
  getFollowing: async () => mockResponse(MOCK_USERS.slice(1)),
  getUserFollowing: async () => mockResponse(MOCK_USERS.slice(1)),
  getFollowers: async () => mockResponse(MOCK_USERS.slice(1)),
  updatePrivacy: async () => mockResponse({}),
  getBadges: async () => mockResponse([]),
  getReputation: async () => mockResponse({ score: 100 }),
  getFilters: async () => mockResponse([]),
};

export const mockProductsApi = {
  getAll: async () => mockResponse(MOCK_PRODUCTS),
  getById: async (id: string) => mockResponse(MOCK_PRODUCTS.find(p => p.id === id) || MOCK_PRODUCTS[0]),
  search: async () => mockResponse(MOCK_PRODUCTS),
  getReviews: async () => mockResponse([]),
  addReview: async () => mockResponse({}),
  updateReview: async () => mockResponse({}),
  deleteReview: async () => mockResponse({}),
  getUserReview: async () => mockResponse(null),
};

export const mockStoriesApi = {
  getAll: async () => mockResponse(MOCK_STORIES),
  create: async () => mockResponse(MOCK_STORIES[0]),
  markViewed: async () => mockResponse({}),
};

export const mockMessagesApi = {
  getConversations: async () => mockResponse(MOCK_CONVERSATIONS),
  getMessages: async () => mockResponse([]),
  send: async () => mockResponse({}),
  search: async () => mockResponse([]),
  markAsRead: async () => mockResponse({}),
  addReaction: async () => mockResponse({}),
  removeReaction: async () => mockResponse({}),
  getReactions: async () => mockResponse([]),
};

export const mockSearchApi = {
  all: async () => mockResponse({ posts: MOCK_POSTS, users: MOCK_USERS, products: MOCK_PRODUCTS }),
  posts: async () => mockResponse(MOCK_POSTS),
  users: async () => mockResponse(MOCK_USERS),
  products: async () => mockResponse(MOCK_PRODUCTS),
};

export const mockCollectionsApi = {
  getAll: async () => mockResponse([]),
  getSavedPosts: async () => mockResponse(MOCK_POSTS.slice(0, 2)),
  create: async () => mockResponse({}),
  addToCollection: async () => mockResponse({}),
  removeFromCollection: async () => mockResponse({}),
};

export const mockReelsApi = {
  getFeed: async () => mockResponse(MOCK_POSTS.filter(p => p.postType === 'video')),
  getById: async () => mockResponse(MOCK_POSTS[0]),
  getByAudio: async () => mockResponse([]),
  getByHashtag: async () => mockResponse([]),
  like: async () => mockResponse({}),
  save: async () => mockResponse({}),
  share: async () => mockResponse({}),
  report: async () => mockResponse({}),
  getComments: async () => mockResponse(MOCK_COMMENTS),
  addComment: async () => mockResponse(MOCK_COMMENTS[0]),
};

export const mockNotificationsApi = {
  getAll: async () => mockResponse([]),
  getUnreadCount: async () => mockResponse({ count: 0 }),
  markAsRead: async () => mockResponse({}),
};

export const mockCartApi = {
  get: async () => mockResponse([]),
  add: async () => mockResponse({}),
  remove: async () => mockResponse({}),
};

export const mockOrdersApi = {
  getMyOrders: async () => mockResponse([]),
  getById: async () => mockResponse(null),
};

export const mockCommunitiesApi = {
  getAll: async () => mockResponse([]),
  getById: async () => mockResponse(null),
  join: async () => mockResponse({}),
  leave: async () => mockResponse({}),
  getRules: async () => mockResponse([]),
  addRule: async () => mockResponse({}),
  deleteRule: async () => mockResponse({}),
  getBadges: async () => mockResponse([]),
  createModerationLog: async () => mockResponse({}),
  getModerationLogs: async () => mockResponse([]),
};

export const mockStreamsApi = {
  getAll: async () => mockResponse([]),
  getById: async () => mockResponse(null),
  create: async () => mockResponse({}),
  start: async () => mockResponse({}),
  end: async () => mockResponse({}),
  join: async () => mockResponse({}),
  leave: async () => mockResponse({}),
  getChat: async () => mockResponse([]),
  sendChat: async () => mockResponse({}),
};
