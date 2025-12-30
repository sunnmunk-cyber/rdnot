import axios from 'axios';
import { Post, User, Product, Comment, Story, Conversation, Order } from '../types';
import {
  mockAuthApi,
  mockPostsApi,
  mockUsersApi,
  mockProductsApi,
  mockStoriesApi,
  mockMessagesApi,
  mockSearchApi,
  mockCollectionsApi,
  mockReelsApi,
  mockNotificationsApi,
  mockCartApi,
  mockOrdersApi,
  mockCommunitiesApi,
  mockStreamsApi,
} from './mockData';

import { API_URL } from '../config/api';

const IS_OFFLINE = process.env.EXPO_PUBLIC_FORCE_OFFLINE === 'true';

const API_BASE_URL = `${API_URL}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let currentUserId: string | null = null;
export const setCurrentUserId = (userId: string | null) => {
  currentUserId = userId;
};
export const getCurrentUserId = () => currentUserId;

export const authApi = IS_OFFLINE ? mockAuthApi : {
  login: (email: string, password: string) =>
    api.post('/auth/signin', { email, password }),
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/signup', data),
  logout: () => api.post('/auth/signout'),
  getMe: () => api.get<User>('/auth/user'),
};

export const postsApi = IS_OFFLINE ? mockPostsApi : {
  getAll: (page = 1, limit = 20) =>
    api.get<Post[]>(`/posts?page=${page}&limit=${limit}`),
  getById: (id: string) => api.get<Post>(`/posts/${id}`),
  create: (data: FormData) =>
    api.post<Post>('/posts', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  like: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }),
  unlike: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }),
  isLiked: (id: string) => api.get(`/posts/${id}/like/${currentUserId}`),
  save: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }),
  unsave: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }),
  isCollected: (id: string) => api.get(`/posts/${id}/collect/${currentUserId}`),
  markInterested: (id: string) => api.post(`/posts/${id}/interested`, { userId: currentUserId }),
  markNotInterested: (id: string) => api.post(`/posts/${id}/not-interested`, { userId: currentUserId }),
  addToFavorites: (id: string) => api.post(`/posts/${id}/favorite`, { userId: currentUserId }),
  getComments: (id: string) => api.get<Comment[]>(`/posts/${id}/comments`),
  addComment: (postId: string, content: string) =>
    api.post('/comments', { postId, userId: currentUserId, content }),
  deleteComment: (commentId: string) => api.delete(`/comments/${commentId}`),
  updateComment: (commentId: string, content: string) => api.patch(`/comments/${commentId}`, { content }),
  getPoll: (id: string) => api.get(`/posts/${id}/poll`),
  createPoll: (id: string, question: string, options: string[], expiresAt?: Date) =>
    api.post(`/posts/${id}/poll`, { question, options, expiresAt }),
  getDuets: (id: string) => api.get(`/posts/${id}/duets`),
  share: (id: string) => api.post(`/posts/${id}/share`, { userId: currentUserId }),
  likeComment: (commentId: string) => api.post(`/comments/${commentId}/like`, { userId: currentUserId }),
  unlikeComment: (commentId: string) => api.post(`/comments/${commentId}/like`, { userId: currentUserId }),
  isCommentLiked: (commentId: string) => api.get(`/comments/${commentId}/like/${currentUserId}`),
};

export const reelsApi = IS_OFFLINE ? mockReelsApi : {
  getFeed: (feedType: 'trending' | 'following' | 'friends' = 'trending', page = 1, limit = 10) =>
    api.get(`/reels?feedType=${feedType}&page=${page}&limit=${limit}`),
  getById: (id: string) => api.get(`/reels/${id}`),
  getByAudio: (audioId: string, page = 1, limit = 20) =>
    api.get(`/reels/audio/${audioId}?page=${page}&limit=${limit}`),
  getByHashtag: (hashtag: string, page = 1, limit = 20) =>
    api.get(`/reels/hashtag/${encodeURIComponent(hashtag)}?page=${page}&limit=${limit}`),
  like: (id: string) => api.post(`/posts/${id}/like`, { userId: currentUserId }),
  save: (id: string) => api.post(`/posts/${id}/collect`, { userId: currentUserId }),
  share: (id: string) => api.post(`/posts/${id}/share`, { userId: currentUserId }),
  report: (id: string, reason: string) => api.post('/reports', { 
    contentType: 'post', 
    contentId: id, 
    reason 
  }),
  getComments: (id: string) => api.get(`/posts/${id}/comments`),
  addComment: (id: string, content: string) => 
    api.post('/comments', { postId: id, userId: currentUserId, content }),
};

export const productsApi = IS_OFFLINE ? mockProductsApi : {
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

export const usersApi = IS_OFFLINE ? mockUsersApi : {
  getById: (id: string) => api.get<User>(`/users/${id}`),
  getByUsername: (username: string) => api.get<User>(`/users/username/${username}`),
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
  getBadges: (id: string) => api.get(`/users/${id}/badges`),
  getReputation: (userId: string, communityId: string) => api.get(`/users/${userId}/reputation/${communityId}`),
  getFilters: (id: string) => api.get(`/users/${id}/filters`),
};

export const storiesApi = IS_OFFLINE ? mockStoriesApi : {
  getAll: () => api.get<Story[]>('/stories'),
  create: (data: FormData) =>
    api.post<Story>('/stories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  markViewed: (id: string, userId: string) => api.post(`/stories/${id}/view`, { userId }),
};

export const messagesApi = IS_OFFLINE ? mockMessagesApi : {
  getConversations: () => api.get<Conversation[]>('/conversations'),
  getMessages: (conversationId: string) =>
    api.get(`/conversations/${conversationId}/messages`),
  send: (conversationId: string, content: string) =>
    api.post(`/conversations/${conversationId}/messages`, { content }),
  search: (query: string) => api.get(`/messages/search?q=${query}`),
  markAsRead: (conversationId: string) => api.post(`/conversations/${conversationId}/read`),
  addReaction: (messageId: string, emoji: string) => api.post(`/messages/${messageId}/reactions`, { emoji }),
  removeReaction: (messageId: string, emoji: string) => api.delete(`/messages/${messageId}/reactions`, { data: { emoji } }),
  getReactions: (messageId: string) => api.get(`/messages/${messageId}/reactions`),
};

export const searchApi = IS_OFFLINE ? mockSearchApi : {
  all: (query: string) => api.get(`/search?q=${query}`),
  posts: (query: string) => api.get<Post[]>(`/search?q=${query}&type=posts`),
  users: (query: string) => api.get<User[]>(`/search?q=${query}&type=users`),
  products: (query: string) => api.get<Product[]>(`/search?q=${query}&type=products`),
};

export const cartApi = IS_OFFLINE ? mockCartApi : {
  get: () => api.get<any[]>('/cart'),
  add: (productId: string, quantity = 1, variant?: string) =>
    api.post('/cart', { productId, quantity, variant }),
  remove: (itemId: string) => api.delete(`/cart/${itemId}`),
};

export const ordersApi = IS_OFFLINE ? mockOrdersApi : {
  getMyOrders: () => api.get<Order[]>('/orders/my'),
  getById: (id: string) => api.get<Order>(`/orders/${id}`),
};

export const communitiesApi = IS_OFFLINE ? mockCommunitiesApi : {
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
  createModerationLog: (id: string, data: any) => api.post(`/communities/${id}/moderation`, data),
  getModerationLogs: (id: string) => api.get(`/communities/${id}/moderation`),
};

export const notificationsApi = IS_OFFLINE ? mockNotificationsApi : {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id: string) => api.post(`/notifications/${id}/read`),
};

export const reportsApi = {
  create: (data: {
    contentType: string;
    contentId: string;
    reportedUserId?: string;
    reason: string;
    description?: string;
  }) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post('/reports', data),
};

export const blocksApi = {
  block: (blockedId: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post('/blocks', { blockedId }),
  unblock: (blockedId: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.delete(`/blocks/${blockedId}`),
};

export const streamsApi = IS_OFFLINE ? mockStreamsApi : {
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

export const duetsApi = {
  create: (originalPostId: string, responsePostId: string, type: 'duet' | 'stitch') =>
    IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post('/duets', { originalPostId, responsePostId, type }),
};

export const pollsApi = {
  vote: (pollId: string, optionId: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/polls/${pollId}/vote`, { optionId }),
  getVote: (pollId: string) => IS_OFFLINE ? Promise.resolve({ data: null }) : api.get(`/polls/${pollId}/vote`),
};

export const filtersApi = {
  getAll: (category?: string) => IS_OFFLINE ? Promise.resolve({ data: [] }) : api.get(`/filters${category ? `?category=${category}` : ''}`),
  getById: (id: string) => IS_OFFLINE ? Promise.resolve({ data: null }) : api.get(`/filters/${id}`),
  save: (id: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/filters/${id}/save`),
  use: (id: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/filters/${id}/use`),
};

export const callsApi = {
  initiate: (receiverId: string, type: 'voice' | 'video') =>
    IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post('/calls', { receiverId, type }),
  answer: (id: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/calls/${id}/answer`),
  end: (id: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/calls/${id}/end`),
  decline: (id: string) => IS_OFFLINE ? Promise.resolve({ data: {} }) : api.post(`/calls/${id}/decline`),
  getHistory: () => IS_OFFLINE ? Promise.resolve({ data: [] }) : api.get('/calls/history'),
  getActive: () => IS_OFFLINE ? Promise.resolve({ data: null }) : api.get('/calls/active'),
};

export const collectionsApi = IS_OFFLINE ? mockCollectionsApi : {
  getAll: (page = 1, limit = 20) => api.get(`/collections?page=${page}&limit=${limit}`),
  getSavedPosts: (page = 1, limit = 20) => api.get(`/users/me/saved?page=${page}&limit=${limit}`),
  create: (name: string, isPrivate: boolean = true) => api.post('/collections', { name, isPrivate }),
  addToCollection: (collectionId: string, postId: string) => api.post(`/collections/${collectionId}/posts`, { postId }),
  removeFromCollection: (collectionId: string, postId: string) => api.delete(`/collections/${collectionId}/posts/${postId}`),
};

export const uploadApi = {
  uploadFile: (formData: FormData) => 
    IS_OFFLINE 
      ? Promise.resolve({ data: { url: 'https://via.placeholder.com/400' } })
      : api.post<{ url: string }>('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

export default api;
