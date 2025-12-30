import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Dimensions,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { productsApi } from '../services/api';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { Search, ShoppingBag, Star, Zap } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const TOP_SHOPS = [
  { id: '1', name: 'Studio One', avatar: 'https://picsum.photos/80/80?random=170', followers: '23K', rating: 4.8 },
  { id: '2', name: 'Urban Chic', avatar: 'https://picsum.photos/80/80?random=171', followers: '10K', rating: 4.5 },
  { id: '3', name: 'Beauty Box', avatar: 'https://picsum.photos/80/80?random=172', followers: '15K', rating: 4.7 },
  { id: '4', name: 'Tech Haven', avatar: 'https://picsum.photos/80/80?random=173', followers: '12K', rating: 4.6 },
  { id: '5', name: 'Home Hub', avatar: 'https://picsum.photos/80/80?random=174', followers: '8K', rating: 4.9 },
];

const CATEGORIES = [
  { id: 'for-you', label: 'For You' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'sports', label: 'Sports' },
  { id: 'food', label: 'Food' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'tech', label: 'Tech' },
  { id: 'beauty', label: 'Beauty' },
];

const SUBCATEGORIES: Record<string, { id: string; name: string; icon: string }[]> = {
  'for-you': [
    { id: '1', name: 'Live', icon: '📺' },
    { id: '2', name: 'Picks', icon: '⭐' },
    { id: '3', name: 'Launch', icon: '🚀' },
    { id: '4', name: 'Deal', icon: '🏷️' },
    { id: '5', name: 'Perks', icon: '❤️' },
    { id: '6', name: 'Orders', icon: '📦' },
    { id: '7', name: 'Coupons', icon: '🎟️' },
    { id: '8', name: 'Service', icon: '🎧' },
    { id: '9', name: 'History', icon: '🕒' },
  ],
  fashion: [
    { id: '1', name: 'T-Shirt', icon: '👕' },
    { id: '2', name: 'Jeans', icon: '👖' },
    { id: '3', name: 'Jacket', icon: '🧥' },
    { id: '4', name: 'Coat', icon: '🧥' },
    { id: '5', name: 'Sweater', icon: '🧶' },
  ],
  sports: [
    { id: '1', name: 'Running', icon: '👟' },
    { id: '2', name: 'Shirt', icon: '👕' },
    { id: '3', name: 'Shorts', icon: '🩳' },
    { id: '4', name: 'Sneakers', icon: '👟' },
    { id: '5', name: 'Socks', icon: '🧦' },
  ],
  food: [
    { id: '1', name: 'Snacks', icon: '🍿' },
    { id: '2', name: 'Drinks', icon: '🥤' },
    { id: '3', name: 'Frozen', icon: '🧊' },
    { id: '4', name: 'Organic', icon: '🥬' },
    { id: '5', name: 'Coffee', icon: '☕' },
  ],
  fresh: [
    { id: '1', name: 'Fruits', icon: '🍎' },
    { id: '2', name: 'Veggies', icon: '🥬' },
    { id: '3', name: 'Dairy', icon: '🥛' },
    { id: '4', name: 'Meat', icon: '🥩' },
    { id: '5', name: 'Seafood', icon: '🦐' },
  ],
  tech: [
    { id: '1', name: 'Phones', icon: '📱' },
    { id: '2', name: 'Laptops', icon: '💻' },
    { id: '3', name: 'Acc.', icon: '⌨️' },
    { id: '4', name: 'Cameras', icon: '📷' },
    { id: '5', name: 'Audio', icon: '🎧' },
  ],
  beauty: [
    { id: '1', name: 'Skin', icon: '💧' },
    { id: '2', name: 'Makeup', icon: '💄' },
    { id: '3', name: 'Hair', icon: '💆' },
    { id: '4', name: 'Perfume', icon: '💐' },
    { id: '5', name: 'Nails', icon: '💅' },
  ],
};

const MOCK_PRODUCTS: Record<string, any[]> = {
  'for-you': [
    { id: '1', name: 'APPLE iPhone', price: 9999, image: 'https://via.placeholder.com/150?text=Apple', sold: 673, discount: 20 },
    { id: '2', name: 'Beef Jerky', price: 128, image: 'https://via.placeholder.com/150?text=Beef', sold: 6553, discount: 15 },
    { id: '3', name: 'Summer Shirt', price: 92, image: 'https://via.placeholder.com/150?text=Shirt', sold: 107 },
    { id: '4', name: 'Yoga Pants', price: 35, image: 'https://via.placeholder.com/150?text=Pants', sold: 34 },
  ]
};

export default function MarketScreen() {
  const navigation = useNavigation<any>();
  const [activeCategory, setActiveCategory] = useState('for-you');
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching
  } = useInfiniteQuery({
    queryKey: ['products', activeCategory],
    queryFn: async ({ pageParam = 1 }) => {
      const categoryParam = activeCategory === 'for-you' ? undefined : activeCategory;
      const response = await productsApi.getAll(pageParam, 20, categoryParam);
      return response.data;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.length < 20) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
  });

  const products = data ? data.pages.flat() : [];

  const flashDeals = React.useMemo(() => {
    return products.slice(0, 6).map((p: any) => ({
      ...p,
      originalPrice: p.originalPrice || Math.round(p.price * 1.2),
      discount: p.discount || 20,
    }));
  }, [products]);

  // Augment products (memoized)
  const augmentedProducts = React.useMemo(() => {
    return products.map((p: any, index: number) => ({
      ...p,
      isNew: p.isNew ?? (index % 3 === 0),
      isPick: p.isPick ?? (index % 4 === 0 || p.price > 1000),
      rating: p.rating ?? (4 + (index % 10) / 10),
    }));
  }, [products]);

  // Client-side filtering
  const displayProducts = React.useMemo(() => {
    if (!activeSubcategory) return augmentedProducts;

    // Special handling for "For You" tabs
    if (activeCategory === 'for-you') {
      if (activeSubcategory === '4') { // Deal
        return augmentedProducts.filter((p: any) => (p.discount || 0) > 0);
      }
      if (activeSubcategory === '3') { // Launch
        return augmentedProducts.filter((p: any) => p.isNew);
      }
      if (activeSubcategory === '2') { // Picks (Top Items)
        return [...augmentedProducts].sort((a: any, b: any) => {
          const scoreA = (parseFloat(a.rating || '0') * 1000) + (a.soldCount || 0);
          const scoreB = (parseFloat(b.rating || '0') * 1000) + (b.soldCount || 0);
          return scoreB - scoreA;
        });
      }
      if (activeSubcategory === '1') { // Live (Video)
          return augmentedProducts.filter((p: any) => p.videoUrl);
      }
      return augmentedProducts;
    }

    // Standard Category Filtering (by subcategory ID)
    return augmentedProducts.filter((p: any) => p.subcategory === activeSubcategory);
  }, [augmentedProducts, activeSubcategory, activeCategory]);

  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const activeFilterTitle = React.useMemo(() => {
    if (!activeSubcategory) return null;
    
    // Titles for "For You" filters
    if (activeCategory === 'for-you') {
      if (activeSubcategory === '4') return '🔥 Hot Deals';
      if (activeSubcategory === '3') return '🚀 New Arrivals';
      if (activeSubcategory === '2') return '🏆 Top Rated & Best Sellers';
      if (activeSubcategory === '1') return '📺 Live Shopping';
    } else {
      // Return subcategory name for other categories
      const sub = SUBCATEGORIES[activeCategory]?.find(s => s.id === activeSubcategory);
      return sub ? `${sub.icon} ${sub.name}` : null;
    }
    
    return null;
  }, [activeSubcategory, activeCategory]);

  const handleSubcategoryPress = (sub: any) => {
    // Navigate if needed, or filter
    if (sub.name === 'Live') {
       // Filter for products with videoUrl if 'Live' is meant to be video products,
       // Or handle separately. For now, let's treat it as a filter.
    }
    setActiveSubcategory(activeSubcategory === sub.id ? null : sub.id);
  };

  const renderStickyHeader = () => (
    <View style={styles.stickyHeaderContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            placeholder="Search products..."
            style={styles.searchInput}
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <TouchableOpacity style={styles.cartButton} onPress={() => navigation.navigate('Cart')}>
          <ShoppingBag size={24} color={colors.text} />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <View style={styles.categoryTabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => { setActiveCategory(cat.id); setActiveSubcategory(null); }}
              style={[styles.categoryTab, activeCategory === cat.id && styles.activeCategoryTab]}
            >
              <Text style={[styles.categoryTabText, activeCategory === cat.id && styles.activeCategoryTabText]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  const renderHeader = () => (
    <View>
      {/* Top Shops (Story Style) - Only show for "For You" */}
      {activeCategory === 'for-you' && (
        <View style={styles.topShopsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Shops</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topShopsContent}>
            {TOP_SHOPS.map(shop => (
              <TouchableOpacity 
                key={shop.id} 
                style={styles.topShopItem}
                onPress={() => navigation.navigate('Shop', { shopId: shop.id })}
              >
                <View style={styles.shopAvatarWrapper}>
                  <Image source={{ uri: shop.avatar }} style={styles.shopAvatarCircle} />
                  <View style={styles.ratingBadge}>
                    <Star size={8} color="white" fill="white" />
                    <Text style={styles.ratingText}>{shop.rating}</Text>
                  </View>
                </View>
                <Text style={styles.topShopName} numberOfLines={1}>{shop.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Flash Deals - Only show for "For You" */}
      {activeCategory === 'for-you' && (
        <View style={styles.flashDealsSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.titleWithIcon}>
              <Zap size={18} color={colors.primary} fill={colors.primary} />
              <Text style={[styles.sectionTitle, { marginLeft: 4 }]}>Flash Deals</Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flashDealsContent}>
            {flashDeals.map(deal => (
              <TouchableOpacity 
                key={deal.id} 
                style={styles.flashDealCard}
                onPress={() => navigation.navigate('ProductDetail', { product: deal })}
              >
                <View style={styles.flashDealImageContainer}>
                  <Image source={{ uri: deal.imageUrl || deal.image }} style={styles.flashDealImage} />
                  <View style={styles.flashDiscountBadge}>
                    <Text style={styles.flashDiscountText}>-{deal.discount}%</Text>
                  </View>
                </View>
                <Text style={styles.flashDealName} numberOfLines={1}>{deal.name}</Text>
                <View style={styles.flashPriceRow}>
                  <Text style={styles.flashPrice}>₹{deal.price}</Text>
                  <Text style={styles.flashOriginalPrice}>₹{deal.originalPrice}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Subcategories (Now scrollable directory style) */}
      <View style={styles.directorySection}>
        {activeCategory === 'for-you' ? (
          <View style={styles.subcategoriesGrid}>
            {(SUBCATEGORIES[activeCategory] || []).map(sub => (
              <TouchableOpacity
                key={sub.id}
                style={[
                  styles.subcategoryItemGrid,
                  activeSubcategory === sub.id && styles.activeSubcategoryItem
                ]}
                onPress={() => handleSubcategoryPress(sub)}
              >
                <View style={styles.subcategoryIconBox}>
                  <Text style={{ fontSize: 24 }}>{sub.icon}</Text>
                </View>
                <Text style={styles.subcategoryName}>{sub.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={styles.subcategoriesRow}
            >
              {(SUBCATEGORIES[activeCategory] || []).map(sub => (
                <TouchableOpacity
                  key={sub.id}
                  style={[
                    styles.subcategoryItem,
                    activeSubcategory === sub.id && styles.activeSubcategoryItem
                  ]}
                  onPress={() => handleSubcategoryPress(sub)}
                >
                  <View style={styles.subcategoryIconBox}>
                    <Text style={{ fontSize: 24 }}>{sub.icon}</Text>
                  </View>
                  <Text style={styles.subcategoryName}>{sub.name}</Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
        )}
      </View>

       {/* Filter Title */}
       {activeFilterTitle && (
          <View style={styles.filterHeader}>
             <Text style={styles.filterTitle}>{activeFilterTitle}</Text>
          </View>
        )}
    </View>
  );

  const renderProductItem = ({ item }: { item: any }) => (
    <View style={styles.productWrapper}>
      <TouchableOpacity
        style={styles.productCard}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.imageUrl || item.image }} style={styles.productImage} />
          {item.discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-{item.discount}%</Text>
            </View>
          )}
          {item.videoUrl && (
            <View style={styles.videoBadge}>
              <Text style={{ fontSize: 10 }}>🎥</Text>
            </View>
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.currency}>₹</Text>
            <Text style={styles.price}>{item.price}</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.sold}>{item.sold || item.soldCount || 0}+ sold</Text>
            <Text style={styles.buyText}>Buy</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderStickyHeader()}
      <FlatList
        data={displayProducts}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: 80 }}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 12 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        onRefresh={refetch}
        refreshing={isRefetching}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No items found.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  stickyHeaderContainer: {
    backgroundColor: colors.card,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
    backgroundColor: colors.card,
  },
  // ... existing styles ...
  filterHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  filterTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  filterSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    width: '100%',
  },
  emptyStateText: {
    color: colors.textMuted,
    fontSize: 16,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: colors.text,
  },
  cartButton: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoryTabsContainer: {
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    marginHorizontal: 4,
  },
  activeCategoryTab: {
    backgroundColor: colors.primary,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  activeCategoryTabText: {
    color: 'white',
  },
    subcategoriesRow: {
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    subcategoriesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 8,
      paddingTop: 8,
    },
    subcategoryItemGrid: {
      alignItems: 'center',
      width: '20%',
      marginBottom: 16,
    },
    subcategoryItem: {
      alignItems: 'center',
      marginRight: 16,
      width: 60,
    },
  activeSubcategoryItem: {
    opacity: 0.7,
  },
  subcategoryIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  subcategoryName: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  productWrapper: {
    width: '50%',
    padding: 4,
  },
  productCard: {
    backgroundColor: colors.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageContainer: {
    position: 'relative',
    height: 160,
    backgroundColor: colors.secondary,
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  videoBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productInfo: {
    padding: 8,
  },
  productName: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 6,
    height: 36, // fixed height for 2 lines
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  currency: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
  price: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: 'bold',
  },
  rupeeSymbol: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sold: {
    fontSize: 10,
    color: colors.textMuted,
  },
    buyText: {
      fontSize: 11,
      color: colors.primary,
      fontWeight: '600',
    },
    // New Sections Styles
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    titleWithIcon: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    seeAllText: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: '500',
    },
    topShopsSection: {
      paddingVertical: 16,
      backgroundColor: colors.card,
      marginTop: 8,
    },
    topShopsContent: {
      paddingHorizontal: 12,
    },
    topShopItem: {
      alignItems: 'center',
      marginHorizontal: 8,
      width: 70,
    },
    shopAvatarWrapper: {
      position: 'relative',
      marginBottom: 4,
    },
    shopAvatarCircle: {
      width: 60,
      height: 60,
      borderRadius: 30,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    ratingBadge: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      backgroundColor: colors.primary,
      paddingHorizontal: 4,
      paddingVertical: 1,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'white',
    },
    ratingText: {
      color: 'white',
      fontSize: 8,
      fontWeight: 'bold',
      marginLeft: 1,
    },
    topShopName: {
      fontSize: 11,
      color: colors.text,
      textAlign: 'center',
      fontWeight: '500',
    },
    flashDealsSection: {
      paddingVertical: 16,
      backgroundColor: colors.card,
      marginTop: 8,
    },
    flashDealsContent: {
      paddingHorizontal: 12,
    },
    flashDealCard: {
      width: 130,
      backgroundColor: colors.background,
      borderRadius: 12,
      marginHorizontal: 6,
      padding: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    flashDealImageContainer: {
      position: 'relative',
      width: '100%',
      height: 100,
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: colors.secondary,
      marginBottom: 8,
    },
    flashDealImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    flashDiscountBadge: {
      position: 'absolute',
      top: 4,
      left: 4,
      backgroundColor: colors.primary,
      paddingHorizontal: 4,
      paddingVertical: 2,
      borderRadius: 4,
    },
    flashDiscountText: {
      color: 'white',
      fontSize: 10,
      fontWeight: 'bold',
    },
    flashDealName: {
      fontSize: 12,
      color: colors.text,
      marginBottom: 4,
    },
    flashPriceRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    flashPrice: {
      fontSize: 14,
      fontWeight: 'bold',
      color: colors.primary,
    },
    flashOriginalPrice: {
      fontSize: 10,
      color: colors.textMuted,
      textDecorationLine: 'line-through',
      marginLeft: 4,
    },
    directorySection: {
      paddingVertical: 16,
      backgroundColor: colors.card,
      marginTop: 8,
    },
  });

