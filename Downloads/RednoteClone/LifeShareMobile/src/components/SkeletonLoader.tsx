import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 4, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius, opacity },
        style,
      ]}
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
    />
  );
}

// Pre-built skeleton layouts
export function PostSkeleton() {
  return (
    <View style={styles.postContainer} accessibilityLabel="Loading post">
      <View style={styles.postHeader}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={styles.postHeaderText}>
          <Skeleton width={120} height={14} />
          <Skeleton width={80} height={12} style={{ marginTop: 4 }} />
        </View>
      </View>
      <Skeleton width="100%" height={200} borderRadius={8} style={{ marginTop: 12 }} />
      <View style={styles.postActions}>
        <Skeleton width={60} height={24} borderRadius={12} />
        <Skeleton width={60} height={24} borderRadius={12} />
        <Skeleton width={60} height={24} borderRadius={12} />
      </View>
    </View>
  );
}

export function ReelSkeleton() {
  return (
    <View style={styles.reelContainer} accessibilityLabel="Loading reel">
      <Skeleton width="100%" height="100%" borderRadius={0} />
      <View style={styles.reelOverlay}>
        <View style={styles.reelInfo}>
          <Skeleton width={36} height={36} borderRadius={18} />
          <Skeleton width={100} height={14} style={{ marginLeft: 10 }} />
        </View>
        <View style={styles.reelActions}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={40} height={40} borderRadius={20} style={{ marginTop: 16 }} />
          <Skeleton width={40} height={40} borderRadius={20} style={{ marginTop: 16 }} />
        </View>
      </View>
    </View>
  );
}

export function ProductSkeleton() {
  return (
    <View style={styles.productContainer} accessibilityLabel="Loading product">
      <Skeleton width="100%" height={150} borderRadius={8} />
      <Skeleton width="80%" height={14} style={{ marginTop: 8 }} />
      <Skeleton width="50%" height={12} style={{ marginTop: 4 }} />
      <Skeleton width="40%" height={16} style={{ marginTop: 8 }} />
    </View>
  );
}

export function UserSkeleton() {
  return (
    <View style={styles.userContainer} accessibilityLabel="Loading user">
      <Skeleton width={50} height={50} borderRadius={25} />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Skeleton width="60%" height={14} />
        <Skeleton width="40%" height={12} style={{ marginTop: 4 }} />
      </View>
      <Skeleton width={80} height={32} borderRadius={16} />
    </View>
  );
}

export function MessageSkeleton() {
  return (
    <View style={styles.messageContainer} accessibilityLabel="Loading message">
      <Skeleton width={44} height={44} borderRadius={22} />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Skeleton width="50%" height={14} />
        <Skeleton width="80%" height={12} style={{ marginTop: 4 }} />
      </View>
      <Skeleton width={40} height={12} />
    </View>
  );
}

export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View accessibilityLabel={`Loading ${count} posts`}>
      {Array.from({ length: count }).map((_, i) => (
        <PostSkeleton key={i} />
      ))}
    </View>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <View style={styles.productGrid} accessibilityLabel={`Loading ${count} products`}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.productGridItem}>
          <ProductSkeleton />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E1E1E1',
  },
  postContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  postActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 16,
  },
  reelContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
  },
  reelOverlay: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  reelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reelActions: {
    alignItems: 'center',
  },
  productContainer: {
    padding: 8,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  productGridItem: {
    width: '50%',
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
});
