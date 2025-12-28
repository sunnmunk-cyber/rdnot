import { useInfiniteQuery } from '@tanstack/react-query';
import { reelsApi } from '../services/api';
import { Post } from '../types';

export const useReelsFeed = (feedType: 'trending' | 'following' | 'friends' = 'trending', limit = 10) => {
  return useInfiniteQuery({
    queryKey: ['reels', feedType],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await reelsApi.getFeed(feedType, pageParam, limit);
      // Ensure we always return an array
      return Array.isArray(response.data) ? response.data : [];
    },
    getNextPageParam: (lastPage, allPages) => {
      // If the last page has fewer items than limit, we've reached the end
      if (!lastPage || lastPage.length < limit) {
        return undefined;
      }
      return allPages.length + 1;
    },
    initialPageParam: 1,
  });
};
