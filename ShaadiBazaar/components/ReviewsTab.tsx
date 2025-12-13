import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Plus, MessageSquare } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Typography from '@/constants/typography';
import { Vendor, Review, ReviewInput, RatingDistribution } from '@/schemas/wedding';
import ReviewSummary from './ReviewSummary';
import ReviewItem from './ReviewItem';
import ReviewFormModal from './ReviewFormModal';
import Button from './Button';
import Icon from './Icon';
import { FontWeight } from '@/types/styles';

export interface ReviewsTabProps {
  /** Vendor information */
  vendor: Vendor;
  /** Current user ID */
  userId?: string;
  /** Callback to load reviews for the vendor */
  onLoadReviews: (vendorId: string) => Promise<Review[]>;
  /** Callback to submit a new review */
  onSubmitReview: (review: ReviewInput) => Promise<void>;
  /** Callback to update an existing review */
  onUpdateReview: (reviewId: string, review: ReviewInput) => Promise<void>;
  /** Callback to delete a review */
  onDeleteReview: (reviewId: string) => Promise<void>;
  /** Callback to vote on review helpfulness */
  onVoteHelpful: (reviewId: string, helpful: boolean) => Promise<void>;
}

const ReviewsTab: React.FC<ReviewsTabProps> = ({
  vendor,
  userId,
  onLoadReviews,
  onSubmitReview,
  onUpdateReview,
  onDeleteReview,
  onVoteHelpful,
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Calculate rating distribution from reviews
  const ratingDistribution: RatingDistribution = React.useMemo(() => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, total: 0, average: 0 };
    
    if (reviews.length === 0) return distribution;

    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });

    distribution.total = reviews.length;
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    distribution.average = totalRating / reviews.length;

    return distribution;
  }, [reviews]);

  // Find user's existing review
  const userReview = userId ? reviews.find(review => review.userId === userId) : null;

  // Load reviews on mount
  useEffect(() => {
    loadReviews();
  }, [vendor.id]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const vendorReviews = await onLoadReviews(vendor.id);
      setReviews(vendorReviews);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadReviews();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmitReview = async (reviewData: ReviewInput) => {
    try {
      setSubmitting(true);
      
      if (editingReview) {
        await onUpdateReview(editingReview.id, reviewData);
      } else {
        await onSubmitReview(reviewData);
      }
      
      // Reload reviews to get updated data
      await loadReviews();
      setShowReviewForm(false);
      setEditingReview(null);
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error; // Re-throw to let the form handle the error
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditReview = (review: Review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await onDeleteReview(reviewId);
      await loadReviews(); // Reload reviews after deletion
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const handleVoteHelpful = async (reviewId: string, helpful: boolean) => {
    try {
      await onVoteHelpful(reviewId, helpful);
      // Optionally reload reviews to get updated helpful counts
      await loadReviews();
    } catch (error) {
      console.error('Error voting on review:', error);
    }
  };

  const handleWriteReview = () => {
    setEditingReview(null);
    setShowReviewForm(true);
  };

  const handleCloseForm = () => {
    setShowReviewForm(false);
    setEditingReview(null);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <Text style={styles.loadingText}>Loading reviews...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Review Summary */}
        <ReviewSummary
          averageRating={ratingDistribution.average}
          totalReviews={ratingDistribution.total}
          ratingDistribution={ratingDistribution}
        />

        {/* Write Review Button */}
        {userId && (
          <View style={styles.writeReviewSection}>
            {userReview ? (
              <View style={styles.userReviewNotice}>
                <Text style={styles.userReviewText}>
                  You've already reviewed this vendor. You can edit or delete your review below.
                </Text>
              </View>
            ) : (
              <Button
                title="Write a Review"
                onPress={handleWriteReview}
                style={styles.writeReviewButton}
              />
            )}
          </View>
        )}

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <View style={styles.reviewsList}>
            <Text style={styles.reviewsListTitle}>
              All Reviews ({reviews.length})
            </Text>
            {reviews.map(review => (
              <ReviewItem
                key={review.id}
                review={review}
                isUserReview={review.userId === userId}
                onEdit={() => handleEditReview(review)}
                onDelete={() => handleDeleteReview(review.id)}
                onHelpful={(helpful) => handleVoteHelpful(review.id, helpful)}
                userVote={null} // TODO: Implement user vote tracking
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <MessageSquare size={64} color={Colors.light.textLight} strokeWidth={1.5} />
            <Text style={styles.emptyStateTitle}>No Reviews Yet</Text>
            <Text style={styles.emptyStateText}>
              Be the first to share your experience with this vendor!
            </Text>
            {userId && (
              <Button
                title="Write First Review"
                onPress={handleWriteReview}
                style={styles.firstReviewButton}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* Review Form Modal */}
      <ReviewFormModal
        visible={showReviewForm}
        vendor={vendor}
        existingReview={editingReview || undefined}
        onClose={handleCloseForm}
        onSubmit={handleSubmitReview}
        loading={submitting}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    marginTop: 16,
  },
  writeReviewSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  writeReviewButton: {
    marginBottom: 8,
  },
  userReviewNotice: {
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  userReviewText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    lineHeight: 20,
  },
  reviewsList: {
    paddingHorizontal: 16,
  },
  reviewsListTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  firstReviewButton: {
    paddingHorizontal: 32,
    backgroundColor: Colors.light.primary,
  },
});

export default ReviewsTab;