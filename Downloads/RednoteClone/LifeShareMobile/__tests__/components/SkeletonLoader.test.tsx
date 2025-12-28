import React from 'react';
import { render } from '@testing-library/react-native';
import { 
  Skeleton, 
  PostSkeleton, 
  ProductSkeleton, 
  UserSkeleton,
  FeedSkeleton 
} from '../../src/components/SkeletonLoader';

describe('Skeleton Components', () => {
  describe('Skeleton', () => {
    it('renders with default props', () => {
      const { getByLabelText } = render(<Skeleton />);
      expect(getByLabelText('Loading')).toBeTruthy();
    });

    it('renders with custom dimensions', () => {
      const { getByLabelText } = render(
        <Skeleton width={100} height={50} borderRadius={10} />
      );
      expect(getByLabelText('Loading')).toBeTruthy();
    });

    it('has progressbar accessibility role', () => {
      const { getByRole } = render(<Skeleton />);
      expect(getByRole('progressbar')).toBeTruthy();
    });
  });

  describe('PostSkeleton', () => {
    it('renders correctly', () => {
      const { getByLabelText } = render(<PostSkeleton />);
      expect(getByLabelText('Loading post')).toBeTruthy();
    });
  });

  describe('ProductSkeleton', () => {
    it('renders correctly', () => {
      const { getByLabelText } = render(<ProductSkeleton />);
      expect(getByLabelText('Loading product')).toBeTruthy();
    });
  });

  describe('UserSkeleton', () => {
    it('renders correctly', () => {
      const { getByLabelText } = render(<UserSkeleton />);
      expect(getByLabelText('Loading user')).toBeTruthy();
    });
  });

  describe('FeedSkeleton', () => {
    it('renders default count of skeletons', () => {
      const { getByLabelText } = render(<FeedSkeleton />);
      expect(getByLabelText('Loading 3 posts')).toBeTruthy();
    });

    it('renders custom count of skeletons', () => {
      const { getByLabelText } = render(<FeedSkeleton count={5} />);
      expect(getByLabelText('Loading 5 posts')).toBeTruthy();
    });
  });
});
