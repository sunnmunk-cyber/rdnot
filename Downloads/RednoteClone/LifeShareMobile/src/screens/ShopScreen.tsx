import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { useQuery } from '@tanstack/react-query';
import { productsApi, usersApi } from '../services/api';
import { Product } from '../types';

const { width } = Dimensions.get('window');

const categories = [
  { id: '1', name: 'Fashion', icon: '👗', count: 120 },
  { id: '2', name: 'Beauty', icon: '💄', count: 85 },
  { id: '3', name: 'Home', icon: '🏠', count: 50 },
  { id: '4', name: 'Tech', icon: '📱', count: 42 },
  { id: '5', name: 'Fitness', icon: '🧘‍♀️', count: 30 },
  { id: '6', name: 'Books', icon: '📚', count: 25 },
];

const featuredShops = [
  { id: '1', name: 'Studio One', avatar: 'https://picsum.photos/80/80?random=170', followers: '23K', rating: 4.8 },
  { id: '2', name: 'Urban Chic', avatar: 'https://picsum.photos/80/80?random=171', followers: '10K', rating: 4.5 },
  { id: '3', name: 'Beauty Box', avatar: 'https://picsum.photos/80/80?random=172', followers: '15K', rating: 4.7 },
];

export default function ShopScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const shopId = route.params?.shopId;
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch All Products
  const { data: allProducts = [] } = useQuery({
    queryKey: ['products'],
    queryFn: async (): Promise<Product[]> => {
      try {
        const response = await productsApi.getAll();
        return response.data;
      } catch (e) {
        return [];
      }
    }
  });

  // Fetch Store User Data if shopId is set
  const { data: storeUser } = useQuery({
    queryKey: ['user', shopId],
    queryFn: async () => {
      if (!shopId) return null;
      try {
        const response = await usersApi.getById(shopId);
        return response.data;
      } catch (e) {
        return null;
      }
    },
    enabled: !!shopId
  });

  // Derived Data
  const flashDeals = allProducts.slice(0, 5).map((p: Product) => ({
    ...p,
    originalPrice: p.originalPrice || parseFloat((p.price * 1.2).toFixed(2)),
    image: p.imageUrl,
    discount: p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 20,
  }));

  const storeProducts = allProducts.filter((p: Product) =>
    p.seller?.id === shopId || (p as any).sellerId === shopId || (!p.seller && !shopId)
  );

  const storeData = {
    id: shopId,
    name: storeUser?.displayName || storeUser?.username || 'Store',
    avatar: storeUser?.avatar || 'https://picsum.photos/100/100?random=88',
    banner: 'https://picsum.photos/800/400?random=99',
    followers: storeUser?.followersCount ? `${storeUser.followersCount}` : '...',
    rating: 4.9,
    desc: storeUser?.bio || 'No description yet.',
    coupons: [
      { id: 'c1', label: '10% OFF', code: 'WELCOME10' },
      { id: 'c2', label: '$5 OFF', code: 'SAVE5' },
    ]
  };

  if (shopId) {
    // Store Profile View
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerSearch}>
            <Ionicons name="search" size={16} color={colors.textMuted} />
            <TextInput
              placeholder="Search in store"
              placeholderTextColor={colors.textMuted}
              style={styles.headerSearchInput}
            />
          </View>
          <TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.storeHeaderContainer}>
            <Image source={{ uri: storeData.banner }} style={styles.storeBanner} />
            <View style={styles.storeInfoCard}>
              <Image source={{ uri: storeData.avatar }} style={styles.storeAvatarLarge} />
              <View style={styles.storeTexts}>
                <Text style={styles.storeNameLarge}>{storeData.name}</Text>
                <View style={styles.storeStatsRow}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.storeRatingText}>{storeData.rating}</Text>
                  <Text style={styles.storeFollowersText}>{storeData.followers} Followers</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.followButton}>
                <Text style={styles.followButtonText}>Follow</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.couponsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {storeData.coupons.map((coupon, index) => (
                <View key={coupon.id} style={[styles.couponCard, index === 0 && { marginLeft: 16 }]}>
                  <View style={styles.couponLeft}>
                    <Text style={styles.couponLabel}>{coupon.label}</Text>
                    <Text style={styles.couponCode}>{coupon.code}</Text>
                  </View>
                  <TouchableOpacity style={styles.couponBtn}>
                    <Text style={styles.couponBtnText}>Get</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.storeTabs}>
            <TouchableOpacity style={[styles.storeTab, styles.activeStoreTab]}>
              <Text style={styles.activeStoreTabText}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.storeTab}>
              <Text style={styles.storeTabText}>All Products</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.storeTab}>
              <Text style={styles.storeTabText}>New</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.storeGrid}>
            {(storeProducts.length > 0 ? storeProducts : flashDeals).map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={styles.storeProductCard}
                onPress={() => navigation.push('ProductDetail', { product: item })}
              >
                <Image source={{ uri: item.imageUrl || (item as any).image }} style={styles.storeProductImage} />
                <View style={styles.storeProductInfo}>
                  <Text style={styles.storeProductName} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.storeProductPrice}>₹{item.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Marketplace Directory View
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Shop</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')}>
          <Ionicons name="cart-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesRow}>
            {categories.map((cat) => (
              <TouchableOpacity key={cat.id} style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryCount}>{cat.count} items</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>⚡ Flash Deals</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={flashDeals}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dealCard}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
              >
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{item.discount}% OFF</Text>
                </View>
                <Image source={{ uri: item.image }} style={styles.dealImage} />
                <Text style={styles.dealName} numberOfLines={1}>{item.name}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.dealPrice}>₹{item.price}</Text>
                  <Text style={styles.originalPrice}>₹{item.originalPrice}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Shops</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {featuredShops.map((shop) => (
            <TouchableOpacity key={shop.id} style={styles.shopCard}>
              <Image source={{ uri: shop.avatar }} style={styles.shopAvatar} />
              <View style={styles.shopInfo}>
                <Text style={styles.shopName}>{shop.name}</Text>
                <View style={styles.shopStats}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.shopRating}>{shop.rating}</Text>
                  <Text style={styles.shopFollowers}>{shop.followers} followers</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.visitButton}>
                <Text style={styles.visitButtonText}>Visit</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  headerSearch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginHorizontal: 12,
    paddingHorizontal: 12,
    height: 36,
  },
  headerSearchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    paddingVertical: 0,
    color: colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    color: colors.text,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  seeAll: {
    color: colors.primary,
    fontSize: 14,
  },
  categoriesRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryCard: {
    width: 90,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  categoryCount: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  dealCard: {
    width: 140,
    backgroundColor: colors.card,
    borderRadius: 12,
    marginLeft: 16,
    overflow: 'hidden',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 1,
  },
  discountText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  dealImage: {
    width: '100%',
    height: 120,
  },
  dealName: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
    padding: 10,
    paddingBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  dealPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
  },
  originalPrice: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  shopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
  },
  shopAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  shopInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shopName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  shopStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  shopRating: {
    fontSize: 13,
    color: colors.text,
    marginLeft: 4,
    marginRight: 12,
  },
  shopFollowers: {
    fontSize: 13,
    color: colors.textMuted,
  },
  visitButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  visitButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  storeHeaderContainer: {
    marginBottom: 16,
  },
  storeBanner: {
    width: '100%',
    height: 150,
  },
  storeInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginTop: -40,
    marginHorizontal: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  storeAvatarLarge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.card,
  },
  storeTexts: {
    flex: 1,
    marginLeft: 12,
  },
  storeNameLarge: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  storeStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  storeRatingText: {
    marginLeft: 4,
    marginRight: 8,
    fontWeight: '600',
    color: colors.text,
    fontSize: 12,
  },
  storeFollowersText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  followButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 12,
  },
  couponsContainer: {
    marginBottom: 20,
  },
  couponCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 8,
    marginRight: 12,
    overflow: 'hidden',
  },
  couponLeft: {
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: colors.borderLight,
    borderStyle: 'dashed',
    justifyContent: 'center'
  },
  couponLabel: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  couponCode: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    textTransform: 'uppercase'
  },
  couponBtn: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
  },
  couponBtnText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  storeTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 16,
  },
  storeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  activeStoreTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    marginBottom: -1,
  },
  storeTabText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  activeStoreTabText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  storeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  storeProductCard: {
    width: (width - 24) / 2,
    backgroundColor: colors.card,
    borderRadius: 12,
    margin: 4,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border
  },
  storeProductImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover'
  },
  storeProductInfo: {
    padding: 10,
  },
  storeProductName: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
    height: 36
  },
  storeProductPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primary,
  },
});
