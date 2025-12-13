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
  like: (id: string) => api.post(`/posts/${id}/like`),
  unlike: (id: string) => api.delete(`/posts/${id}/like`),
  save: (id: string) => api.post(`/posts/${id}/save`),
  unsave: (id: string) => api.delete(`/posts/${id}/save`),
  getComments: (id: string) => api.get<Comment[]>(`/posts/${id}/comments`),
  addComment: (id: string, content: string) =>
    api.post<Comment>(`/posts/${id}/comments`, { content }),
  // Content preferences - Algorithm training
  markInterested: (id: string) => api.post(`/posts/${id}/interested`),
  markNotInterested: (id: string) => api.post(`/posts/${id}/not-interested`),
  addToFavorites: (id: string) => api.post(`/posts/${id}/favorite`),
  removeFromFavorites: (id: string) => api.delete(`/posts/${id}/favorite`),
  // Remix (Duet/Stitch)
  createRemix: (data: FormData) =>
    api.post<Post>('/posts/remix', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// Products
export const productsApi = {
  getAll: (page = 1, limit = 20, category?: string) =>
    api.get<Product[]>(`/products?page=${page}&limit=${limit}${category ? `&category=${category}` : ''}`),
  getById: (id: string) => api.get<Product>(`/products/${id}`),
  search: (query: string) => api.get<Product[]>(`/search/products?q=${query}`), // Fixed endpoint
  getReviews: (id: string) => api.get<any[]>(`/products/${id}/reviews`),
};

// Users
export const usersApi = {
  getById: (id: string) => api.get<User>(`/users/${id}`),
  getByUsername: (username: string) => api.get<User>(`/users/username/${username}`),
  follow: (id: string) => api.post(`/users/${id}/follow`),
  unfollow: (id: string) => api.delete(`/users/${id}/follow`),
  getPosts: (id: string) => api.get<Post[]>(`/users/${id}/posts`),
  updateProfile: (data: Partial<User>) => api.patch<User>('/users/me', data),
  getFollowRequests: () => api.get<User[]>('/users/requests/pending'),
  acceptFollowRequest: (followerId: string) => api.post(`/users/requests/${followerId}/accept`),
  declineFollowRequest: (followerId: string) => api.post(`/users/requests/${followerId}/decline`),
  updatePrivacy: (isPrivate: boolean) => api.post('/users/privacy', { isPrivate }),
};

// Stories
export const storiesApi = {
  getAll: () => api.get<Story[]>('/stories'),
  create: (data: FormData) =>
    api.post<Story>('/stories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  markViewed: (id: string) => api.post(`/stories/${id}/view`),
};

// Messages
export const messagesApi = {
  getConversations: () => api.get<Conversation[]>('/conversations'),
  getMessages: (conversationId: string) =>
    api.get(`/conversations/${conversationId}/messages`),
  send: (conversationId: string, content: string) =>
    api.post(`/conversations/${conversationId}/messages`, { content }),
};

// Search
export const searchApi = {
  all: (query: string) => api.get(`/search?q=${query}`),
  posts: (query: string) => api.get<Post[]>(`/search/posts?q=${query}`),
  users: (query: string) => api.get<User[]>(`/search/users?q=${query}`),
  products: (query: string) => api.get<Product[]>(`/search/products?q=${query}`),
};

// Cart
export const cartApi = {
  get: () => api.get<any[]>('/cart'),
  add: (productId: string, quantity = 1, variant?: string) =>
    api.post('/cart', { productId, quantity, variant }),
  remove: (itemId: string) => api.delete(`/cart/${itemId}`),
};

export default api;
