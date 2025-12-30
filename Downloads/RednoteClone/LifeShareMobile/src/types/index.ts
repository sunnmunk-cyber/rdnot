export interface User {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  avatar?: string;
  bio?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isPrivate?: number;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  region?: string;
}

export interface Post {
  id: string;
  title: string;
  description?: string; // Matches backend
  content?: string; // Legacy mobile field
  imageUrl: string;
  videoUrl?: string;
  postType: 'image' | 'video' | 'carousel';
  likesCount: number;
  commentsCount: number;
  tags?: string[];
  createdAt: string;
  user: User;
  taggedProduct?: Product;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: User;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  images?: string[];
  rating: number;
  soldCount: number;
  category: string;
  seller: User;
}

export interface Story {
  id: string;
  imageUrl: string;
  user: User;
  viewed: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  user: User;
  lastMessage?: any; // Can be string or Message object
  unreadCount: number;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: string;
  user: User;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  status: string;
  createdAt: string;
  product: Product;
}
