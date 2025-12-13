import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { ThumbsUp, ThumbsDown, Edit, Trash2, MoreHorizontal } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Typography from '@/constants/typography';
import { Review } from '@/schemas/wedding';
import StarRating from './StarRating';
import Card from './Card';
import Icon from './Icon';
import { FontWeight } from '@/types/styles';

export interface ReviewItemProps {
  /** Review data to display */
  review: Review;
  /** Whether this review belongs to the current user */
  isUserReview: boolean;
  /** Callback when user wants to edit their review */
  onEdit?: () => void;
  /** Callback when user wants to delete their review */
  onDelete?: () => void;
  /** Callback when user votes on review helpfulness */
  onHelpful?: (helpful: boolean) => void;
  /** Whether the user has already voted on this review */
  userVote?: boolean | null; // true = helpful, false = not helpful, null = no vote
  /** Test ID for testing */
  testID?: string;
}

const ReviewItem: React.FC<ReviewItemProps> = ({
  review,
  isUserReview,
  onEdit,
  onDelete,
  onHelpful,
  userVote,
  testID,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showActions, setShowActions] = useState(false);

  // Calculate if content needs truncation
  const maxLength = 150;
  const needsTruncation = review.content.length > maxLength;
  const displayContent = needsTruncation && !isExpanded
    ? review.content.substring(0, maxLength) + '...'
    : review.content;

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      if (diffInHours < 1) return 'Just now';
      return `${diffInHours}h ago`;
    } else if (diffInHours < 24 * 7) {
      const days = Math.floor(diffInHours / 24);
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  // Generate user initials
  const getUserInitials = () => {
    if (review.userInitials) return review.userInitials;
    // Fallback to generating from user ID or anonymous
    return 'AN'; // Anonymous
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Review',
      'Are you sure you want to delete this review? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: onDelete,
        },
      ]
    );
  };

  const handleHelpfulVote = (helpful: boolean) => {
    if (onHelpful) {
      onHelpful(helpful);
    }
  };

  return (
    <Card variant="elevated" style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getUserInitials()}</Text>
          </View>
          <View style={styles.userDetails}>
            <View style={styles.ratingRow}>
              <StarRating rating={review.rating} size="small" />
              <Text style={styles.dateText}>
                {formatDate(review.createdAt)}
                {review.edited && <Text style={styles.editedText}> • edited</Text>}
              </Text>
            </View>
          </View>
        </View>
        
        {isUserReview && (
          <TouchableOpacity
            onPress={() => setShowActions(!showActions)}
            style={styles.moreButton}
            accessibilityLabel="Review options"
          >
            <MoreHorizontal size={20} color={Colors.light.textLight} strokeWidth={1.5} />
          </TouchableOpacity>
        )}
      </View>

      {/* User Actions Menu */}
      {isUserReview && showActions && (
        <View style={styles.actionsMenu}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setShowActions(false);
              onEdit?.();
            }}
            accessibilityLabel="Edit review"
          >
            <Edit size={16} color={Colors.light.primary} strokeWidth={1.5} />
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setShowActions(false);
              handleDelete();
            }}
            accessibilityLabel="Delete review"
          >
            <Icon icon={Trash2} size={16} color={Colors.light.error} />
            <Text style={[styles.actionText, { color: Colors.light.error }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        {review.title && (
          <Text style={styles.title}>{review.title}</Text>
        )}
        <Text style={styles.reviewText}>{displayContent}</Text>
        
        {needsTruncation && (
          <TouchableOpacity
            onPress={() => setIsExpanded(!isExpanded)}
            style={styles.readMoreButton}
          >
            <Text style={styles.readMoreText}>
              {isExpanded ? 'Read Less' : 'Read More'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Helpful Voting */}
      {!isUserReview && onHelpful && (
        <View style={styles.helpfulSection}>
          <Text style={styles.helpfulLabel}>Was this helpful?</Text>
          <View style={styles.helpfulButtons}>
            <TouchableOpacity
              style={[
                styles.helpfulButton,
                userVote === true && styles.helpfulButtonActive,
              ]}
              onPress={() => handleHelpfulVote(true)}
              accessibilityLabel="Mark as helpful"
            >
              <Icon
                icon={ThumbsUp}
                size={16}
                color={userVote === true ? Colors.light.success : Colors.light.textLight}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.helpfulButton,
                userVote === false && styles.helpfulButtonActive,
              ]}
              onPress={() => handleHelpfulVote(false)}
              accessibilityLabel="Mark as not helpful"
            >
              <Icon
                icon={ThumbsDown}
                size={16}
                color={userVote === false ? Colors.light.error : Colors.light.textLight}
              />
            </TouchableOpacity>
          </View>
          {review.helpful > 0 && (
            <Text style={styles.helpfulCount}>
              {review.helpful} found this helpful
            </Text>
          )}
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600' as FontWeight,
    color: Colors.light.background,
  },
  userDetails: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    marginLeft: 8,
  },
  editedText: {
    fontStyle: 'italic',
  },
  moreButton: {
    padding: 4,
  },
  actionsMenu: {
    flexDirection: 'row',
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.primary,
    fontWeight: '500' as FontWeight,
  },
  content: {
    marginBottom: 12,
  },
  title: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 6,
  },
  reviewText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    lineHeight: 20,
  },
  readMoreButton: {
    marginTop: 6,
  },
  readMoreText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.primary,
    fontWeight: '500' as FontWeight,
  },
  helpfulSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: 12,
  },
  helpfulLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
  },
  helpfulButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  helpfulButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: Colors.light.backgroundAlt,
  },
  helpfulButtonActive: {
    backgroundColor: Colors.light.primary + '20',
  },
  helpfulCount: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    marginLeft: 'auto',
  },
});

export default ReviewItem;