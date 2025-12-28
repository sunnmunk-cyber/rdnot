import axios from 'axios';
import { Post, User, Product, Comment, Story, Conversation } from '../types';

// Update this to your backend URL
import { API_URL } from '../config/api';

const API_BASE_URL = `${API_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to get current user ID (should be set after login)
let currentUserId: string | null = null;
export const setCurrentUserId = (userId: string | null) => {
  currentUserId = userId;
};
export const getCurrentUserId = () => currentUserId;

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/signin', { email, password }),
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/signup', data),
  logout: () => api.post('/auth/signout'),
  getMe: () => api.get<User>('/auth/user'),
};

// Posts
export const postsApi = {
  getAll: (page = 1, limit = 20) =>
    api.get<Post[]>(`/posts?page=${page}&limit=${limit}`),
  getById: (id: string) => api.get<Post>(`/posts/${id}`),
  create: (data: FormData) =>
    api.post<Post>('/posts', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  // Like toggles on backend - POST to toggle
  like: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }),
  unlike: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }), // Same endpoint toggles
  // Check like status
  isLiked: (id: string) => api.get(`/posts/${id}/like/${currentUserId}`),
  // Collect/Save - backend uses /collect endpoint (toggles)
  save: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }),
  unsave: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }), // Same endpoint toggles
  isCollected: (id: string) => api.get(`/posts/${id}/collect/${currentUserId}`),
  // Content preferences - Algorithm training
  markInterested: (id: string) => api.post(`/posts/${id}/interested`, { userId: currentUserId }),
  markNotInterested: (id: string) => api.post(`/posts/${id}/not-interested`, { userId: currentUserId }),
  addToFavorites: (id: string) => api.post(`/posts/${id}/favorite`, { userId: currentUserId }),
  // Comments
  getComments: (id: string) => api.get<Comment[]>(`/posts/${id}/comments`),
  addComment: (postId: string, content: string) =>
    api.post('/comments', { postId, userId: currentUserId, content }),
  deleteComment: (commentId: string) => api.delete(`/comments/${commentId}`),
  updateComment: (commentId: string, content: string) => api.patch(`/comments/${commentId}`, { content }),
  // Polls
  getPoll: (id: string) => api.get(`/posts/${id}/poll`),
  createPoll: (id: string, question: string, options: string[], expiresAt?: Date) =>
    api.post(`/posts/${id}/poll`, { question, options, expiresAt }),
  // Duets/Stitches
  getDuets: (id: string) => api.get(`/posts/${id}/duets`),
  // Share tracking
  share: (id: string) => api.post(`/posts/${id}/share`, { userId: currentUserId }),
  
  // Comment reactions
  likeComment: (commentId: string) => api.post(`/comments/${commentId}/like`, { userId: currentUserId }),
  unlikeComment: (commentId: string) => api.post(`/comments/${commentId}/like`, { userId: currentUserId }),
  isCommentLiked: (commentId: string) => api.get(`/comments/${commentId}/like/${currentUserId}`),
};

// Reels (Video Posts)
export const reelsApi = {
  // Get reels feed - video posts only
  getFeed: (feedType: 'trending' | 'following' | 'friends' = 'trending', page = 1, limit = 10) =>
    api.get(`/reels?feedType=${feedType}&page=${page}&limit=${limit}`),
  // Get single reel
  getById: (id: string) => api.get(`/reels/${id}`),
  // Get reels by audio/sound
  getByAudio: (audioId: string, page = 1, limit = 20) =>
    api.get(`/reels/audio/${audioId}?page=${page}&limit=${limit}`),
  // Get reels by hashtag
  getByHashtag: (hashtag: string, page = 1, limit = 20) =>
    api.get(`/reels/hashtag/${encodeURIComponent(hashtag)}?page=${page}&limit=${limit}`),
  // Like/unlike reel
  like: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }),
  // Save/unsave reel
  save: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }),
  // Share reel
  share: (id: string) => api.post(`/posts/${id}/share`, { userId: currentUserId }),
  // Report reel
  report: (id: string, reason: string) => api.post('/reports', { 
    contentType: 'post', 
    contentId: id, 
    reason 
  }),
  // Get comments
  getComments: (id: string) => api.get(`/posts/${id}/comments`),
  // Add comment
  addComment: (id: string, content: string) => 
    api.post('/comments', { postId: id, userId: currentUserId, content }),
};

// Products
export const productsApi = {
  getAll: (page = 1, limit = 20, category?: string) =>
    api.get<Product[]>(`/products?page=${page}&limit=${limit}${category ? `&category=${category}` : ''}`),
  getById: (id: string) => api.get<Product>(`/products/${id}`),
  search: (query: string) => api.get<Product[]>(`/search?q=${query}&type=products`),
  getReviews: (id: string) => api.get<any[]>(`/products/${id}/reviews`),
  addReview: (id: string, data: { rating: number; comment: string; images?: string[] }) =>
    api.post(`/products/${id}/reviews`, { ...data, userId: currentUserId }),
  updateReview: (productId: string, reviewId: string, data: { rating: number; comment: string }) =>
    api.patch(`/products/${productId}/reviews/${reviewId}`, data),
  deleteReview: (productId: string, reviewId: string) =>
    api.delete(`/products/${productId}/reviews/${reviewId}`),
  getUserReview: (productId: string) =>
    api.get(`/products/${productId}/reviews/user/${currentUserId}`),
};

// Users
export const usersApi = {
  getById: (id: string) => api.get<User>(`/users/${id}`),
  getByUsername: (username: string) => api.get<User>(`/users/username/${username}`),
  // Follow toggles on backend - POST with followerId
  follow: (id: string, followerId: string) => api.post(`/users/${id}/follow`, { followerId }),
  unfollow: (id: string, followerId: string) => api.post(`/users/${id}/unfollow`, { followerId }),
  isFollowing: (id: string, followerId: string) => api.get(`/users/${id}/follow/${followerId}`),
  getPosts: (id: string) => api.get<Post[]>(`/users/${id}/posts`),
  updateProfile: (data: Partial<User>) => api.patch<User>('/users/me', data),
  getFollowRequests: () => api.get<User[]>('/users/requests/pending'),
  acceptFollowRequest: (followerId: string) => api.post(`/users/requests/${followerId}/accept`),
  declineFollowRequest: (followerId: string) => api.post(`/users/requests/${followerId}/decline`),
  getFollowing: () => api.get<User[]>('/users/me/following'),
  getUserFollowing: (id: string) => api.get<User[]>(`/users/${id}/following`),
  getFollowers: (id: string) => api.get<User[]>(`/users/${id}/followers`),
  updatePrivacy: (isPrivate: boolean) => api.post('/users/privacy', { isPrivate }),
  // Badges
  getBadges: (id: string) => api.get(`/users/${id}/badges`),
  getReputation: (userId: string, communityId: string) => api.get(`/users/${userId}/reputation/${communityId}`),
  getFilters: (id: string) => api.get(`/users/${id}/filters`),
};

// Stories
export const storiesApi = {
  getAll: () => api.get<Story[]>('/stories'),
  create: (data: FormData) =>
    api.post<Story>('/stories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  markViewed: (id: string, userId: string) => api.post(`/stories/${id}/view`, { userId }),
};

// Messages
export const messagesApi = {
  getConversations: () => api.get<Conversation[]>('/conversations'),
  getMessages: (conversationId: string) =>
    api.get(`/conversations/${conversationId}/messages`),
  send: (conversationId: string, content: string) =>
    api.post(`/conversations/${conversationId}/messages`, { content }),
  search: (query: string) => api.get(`/messages/search?q=${query}`),
  markAsRead: (conversationId: string) => api.post(`/conversations/${conversationId}/read`),
  // Reactions
  addReaction: (messageId: string, emoji: string) => api.post(`/messages/${messageId}/reactions`, { emoji }),
  removeReaction: (messageId: string, emoji: string) => api.delete(`/messages/${messageId}/reactions`, { data: { emoji } }),
  getReactions: (messageId: string) => api.get(`/messages/${messageId}/reactions`),
};

// Search
export const searchApi = {
  all: (query: string) => api.get(`/search?q=${query}`),
  posts: (query: string) => api.get<Post[]>(`/search?q=${query}&type=posts`),
  users: (query: string) => api.get<User[]>(`/search?q=${query}&type=users`),
  products: (query: string) => api.get<Product[]>(`/search?q=${query}&type=products`),
};

// Cart
export const cartApi = {
  get: () => api.get<any[]>('/cart'),
  add: (productId: string, quantity = 1, variant?: string) =>
    api.post('/cart', { productId, quantity, variant }),
  remove: (itemId: string) => api.delete(`/cart/${itemId}`),
};

// Communities
export const communitiesApi = {
  getAll: () => api.get('/communities'),
  getById: (id: string) => api.get(`/communities/${id}`),
  join: (id: string, userId: string) => api.post(`/communities/${id}/join`, { userId }),
  leave: (id: string, userId: string) => api.post(`/communities/${id}/leave`, { userId }),
  getRules: (id: string) => api.get(`/communities/${id}/rules`),
  addRule: (id: string, title: string, description?: string) => 
    api.post(`/communities/${id}/rules`, { title, description }),
  deleteRule: (communityId: string, ruleId: string) => 
    api.delete(`/communities/${communityId}/rules/${ruleId}`),
  getBadges: (id: string) => api.get(`/communities/${id}/badges`),
  // Moderation
  createModerationLog: (id: string, data: any) => api.post(`/communities/${id}/moderation`, data),
  getModerationLogs: (id: string) => api.get(`/communities/${id}/moderation`),
};

// Notifications
export const notificationsApi = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.post(`/notifications/${id}/read`),
};

// Reports & Blocks
export const reportsApi = {
  create: (data: {
    contentType: string;
    contentId: string;
    reportedUserId?: string;
    reason: string;
    description?: string;
  }) => api.post('/reports', data),
};

export const blocksApi = {
  block: (blockedId: string) => api.post('/blocks', { blockedId }),
  unblock: (blockedId: string) => api.delete(`/blocks/${blockedId}`),
};

// Live Streams
export const streamsApi = {
  getAll: (status?: string) => api.get(`/streams${status ? `?status=${status}` : ''}`),
  getById: (id: string) => api.get(`/streams/${id}`),
  create: (title: string, description?: string, scheduledAt?: Date) =>
    api.post('/streams', { title, description, scheduledAt }),
  start: (id: string) => api.post(`/streams/${id}/start`),
  end: (id: string) => api.post(`/streams/${id}/end`),
  join: (id: string) => api.post(`/streams/${id}/join`),
  leave: (id: string) => api.post(`/streams/${id}/leave`),
  getChat: (id: string) => api.get(`/streams/${id}/chat`),
  sendChat: (id: string, message: string, type?: string) =>
    api.post(`/streams/${id}/chat`, { message, type }),
};

// Duets & Stitches
export const duetsApi = {
  create: (originalPostId: string, responsePostId: string, type: 'duet' | 'stitch') =>
    api.post('/duets', { originalPostId, responsePostId, type }),
};

// Polls
export const pollsApi = {
  vote: (pollId: string, optionId: string) => api.post(`/polls/${pollId}/vote`, { optionId }),
  getVote: (pollId: string) => api.get(`/polls/${pollId}/vote`),
};

// AR Filters
export const filtersApi = {
  getAll: (category?: string) => api.get(`/filters${category ? `?category=${category}` : ''}`),
  getById: (id: string) => api.get(`/filters/${id}`),
  save: (id: string) => api.post(`/filters/${id}/save`),
  use: (id: string) => api.post(`/filters/${id}/use`),
};

// Calls
export const callsApi = {
  initiate: (receiverId: string, type: 'voice' | 'video') =>
    api.post('/calls', { receiverId, type }),
  answer: (id: string) => api.post(`/calls/${id}/answer`),
  end: (id: string) => api.post(`/calls/${id}/end`),
  decline: (id: string) => api.post(`/calls/${id}/decline`),
  getHistory: () => api.get('/calls/history'),
  getActive: () => api.get('/calls/active'),
};

export const collectionsApi = {
  getAll: (page = 1, limit = 20) => api.get(`/collections?page=${page}&limit=${limit}`),
  getSavedPosts: (page = 1, limit = 20) => api.get(`/users/me/saved?page=${page}&limit=${limit}`),
  create: (name: string, isPrivate: boolean = true) => api.post('/collections', { name, isPrivate }),
  addToCollection: (collectionId: string, postId: string) => api.post(`/collections/${collectionId}/posts`, { postId }),
  removeFromCollection: (collectionId: string, postId: string) => api.delete(`/collections/${collectionId}/posts/${postId}`),
};

// Upload
export const uploadApi = {
  uploadFile: (formData: FormData) => 
    api.post<{ url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default api;
