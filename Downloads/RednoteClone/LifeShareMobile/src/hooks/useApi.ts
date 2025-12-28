import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  postsApi, 
  productsApi, 
  usersApi, 
  storiesApi, 
  messagesApi, 
  authApi,
  communitiesApi,
  notificationsApi,
  streamsApi,
  getCurrentUserId,
} from '../services/api';

// Posts hooks
export const usePosts = (page = 1) => {
  return useQuery({
    queryKey: ['posts', page],
    queryFn: () => postsApi.getAll(page),
  });
};

export const usePost = (id: string) => {
  return useQuery({
    queryKey: ['post', id],
    queryFn: () => postsApi.getById(id),
    enabled: !!id,
  });
};

export const useLikePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId }: { postId: string; userId: string }) => 
      postsApi.like(postId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
};

export const useCollectPost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId }: { postId: string; userId: string }) => 
      postsApi.collect(postId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
};

export const useComments = (postId: string) => {
  return useQuery({
    queryKey: ['comments', postId],
    queryFn: () => postsApi.getComments(postId),
    enabled: !!postId,
  });
};

export const useAddComment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, userId, content }: { postId: string; userId: string; content: string }) =>
      postsApi.addComment(postId, userId, content),
    onSuccess: (_, { postId }) => queryClient.invalidateQueries({ queryKey: ['comments', postId] }),
  });
};

// Products hooks
export const useProducts = (page = 1, category?: string) => {
  return useQuery({
    queryKey: ['products', page, category],
    queryFn: () => productsApi.getAll(page, 20, category),
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getById(id),
    enabled: !!id,
  });
};

// User hooks
export const useUser = (id: string) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  });
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => authApi.getMe(),
  });
};

export const useFollowUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, followerId }: { userId: string; followerId: string }) => 
      usersApi.follow(userId, followerId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user'] }),
  });
};

// Stories hooks
export const useStories = () => {
  return useQuery({
    queryKey: ['stories'],
    queryFn: () => storiesApi.getAll(),
  });
};

// Messages hooks
export const useConversations = () => {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => messagesApi.getConversations(),
  });
};

export const useMessages = (conversationId: string) => {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messagesApi.getMessages(conversationId),
    enabled: !!conversationId,
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string }) =>
      messagesApi.send(conversationId, content),
    onSuccess: (_, { conversationId }) => 
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] }),
  });
};

// Communities hooks
export const useCommunities = () => {
  return useQuery({
    queryKey: ['communities'],
    queryFn: () => communitiesApi.getAll(),
  });
};

export const useCommunity = (id: string) => {
  return useQuery({
    queryKey: ['community', id],
    queryFn: () => communitiesApi.getById(id),
    enabled: !!id,
  });
};

export const useJoinCommunity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ communityId, userId }: { communityId: string; userId: string }) =>
      communitiesApi.join(communityId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities'] }),
  });
};

// Notifications hooks
export const useNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll(),
  });
};

export const useUnreadCount = () => {
  return useQuery({
    queryKey: ['unreadCount'],
    queryFn: () => notificationsApi.getUnreadCount(),
  });
};

// Live Streams hooks
export const useLiveStreams = (status?: string) => {
  return useQuery({
    queryKey: ['streams', status],
    queryFn: () => streamsApi.getAll(status),
  });
};

export const useLiveStream = (id: string) => {
  return useQuery({
    queryKey: ['stream', id],
    queryFn: () => streamsApi.getById(id),
    enabled: !!id,
  });
};
