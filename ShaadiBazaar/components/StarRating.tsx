import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import Colors from '@/constants/colors';

export interface StarRatingProps {
  /** Current rating value (0-5) */
  rating: number;
  /** Size variant for the stars */
  size?: 'small' | 'medium' | 'large';
  /** Whether the rating is interactive (can be changed) */
  interactive?: boolean;
  /** Callback when rating changes (only for interactive mode) */
  onRatingChange?: (rating: number) => void;
  /** Maximum number of stars (default: 5) */
  maxStars?: number;
  /** Color for filled stars */
  fillColor?: string;
  /** Color for empty stars */
  emptyColor?: string;
  /** Whether to show half stars */
  allowHalfStars?: boolean;
  /** Test ID for testing */
  testID?: string;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  size = 'medium',
  interactive = false,
  onRatingChange,
  maxStars = 5,
  fillColor = '#FFD700', // Gold color
  emptyColor = '#FFFFFF', // Pure white fill for empty stars (better contrast on cream)
  allowHalfStars = true,
  testID,
}) => {
  const starSizes = {
    small: 12,
    medium: 16,
    large: 24,
  };

  const starSize = starSizes[size];
  const touchableSize = Math.max(starSize + 8, 32); // Minimum 32px touch target

  const handleStarPress = (starIndex: number) => {
    if (interactive && onRatingChange) {
      const newRating = starIndex + 1;
      // Allow deselecting by tapping the same star
      if (rating === newRating) {
        onRatingChange(0); // Unselect all stars
      } else {
        onRatingChange(newRating);
      }
    }
  };

  const renderStar = (starIndex: number) => {
    const starValue = starIndex + 1;
    const isFullStar = rating >= starValue;
    const isHalfStar = allowHalfStars && rating >= starValue - 0.5 && rating < starValue;
    
    let starColor = '#D4AF37'; // Gold border to complement the cream background
    let fillColor = emptyColor; // White fill by default
    
    if (isFullStar) {
      fillColor = '#FFD700'; // Gold fill for selected stars
    } else if (isHalfStar) {
      fillColor = '#FFD700'; // Gold fill for half stars
    }

    if (interactive) {
      return (
        <TouchableOpacity
          key={starIndex}
          onPress={() => handleStarPress(starIndex)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
          style={[
            styles.starTouchable,
            {
              width: touchableSize,
              height: touchableSize,
            },
          ]}
        >
          <View style={styles.starWrapper}>
            <Star
              size={starSize}
              color={starColor}
              fill={fillColor}
              fillOpacity={isHalfStar ? 0.5 : 1}
              strokeWidth={1.5}
            />
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <View key={starIndex} style={styles.starContainer}>
        <View style={styles.starWrapper}>
          <Star
            size={starSize}
            color={starColor}
            fill={fillColor}
            fillOpacity={isHalfStar ? 0.5 : 1}
            strokeWidth={1.5}
          />
        </View>
      </View>
    );
  };

  return (
    <View
      style={[styles.container, interactive && styles.interactiveContainer]}
      testID={testID}
      accessibilityRole={interactive ? 'adjustable' : 'text'}
      accessibilityLabel={
        interactive
          ? `Rating input, current rating ${rating} out of ${maxStars} stars`
          : `Rating ${rating} out of ${maxStars} stars`
      }
      accessibilityValue={
        interactive
          ? {
              min: 0,
              max: maxStars,
              now: rating,
            }
          : undefined
      }
    >
      {Array.from({ length: maxStars }, (_, index) => renderStar(index))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  interactiveContainer: {
    // Add some padding for better touch targets
    paddingVertical: 4,
  },
  starContainer: {
    marginRight: 2,
  },
  starTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 2,
  },
  starWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3, // For Android
  },
});

export default StarRating;