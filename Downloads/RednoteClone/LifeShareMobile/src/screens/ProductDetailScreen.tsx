import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Share2, ShoppingBag, Star, Heart, MessageCircle, Minus, Plus, Store, ShieldCheck, Truck, ChevronRight } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { Video, ResizeMode } from 'expo-av';

const { width } = Dimensions.get('window');

import { productsApi, cartApi } from '../services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';

export default function ProductDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const product = route.params?.product;

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('M');
  const [showServiceModal, setShowServiceModal] = useState(false);
  const queryClient = useQueryClient();

  // Add to Cart Mutation
  const addToCartMutation = useMutation({
    mutationFn: () => cartApi.add(product.id, quantity, selectedSize),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      Alert.alert('Success', 'Added to cart!');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to add to cart');
    }
  });

  const handleAddToCart = () => {
    addToCartMutation.mutate();
  };

  const { data: reviews = [] } = useQuery({
    queryKey: ['product-reviews', product?.id],
    queryFn: async () => {
      if (!product?.id) return [];
      const response = await productsApi.getReviews(product.id);
      return response.data;
    },
    enabled: !!product?.id,
  });

  const sizes = ['XS', 'S', 'M', 'L', 'XL'];

  const recommendedProducts = [
    { id: 'r1', name: 'Matching Acc.', price: 150, imageUrl: 'https://picsum.photos/200/200?random=1' },
    { id: 'r2', name: 'Similar Style', price: 450, imageUrl: 'https://picsum.photos/200/200?random=2' },
    { id: 'r3', name: 'Top Rated', price: 990, imageUrl: 'https://picsum.photos/200/200?random=3' },
    { id: 'r4', name: 'New Arrival', price: 320, imageUrl: 'https://picsum.photos/200/200?random=4' },
  ];

  if (!product) return null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Service Guarantee Modal */}
      <Modal
        visible={showServiceModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowServiceModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowServiceModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Service Guarantee</Text>
                  <TouchableOpacity onPress={() => setShowServiceModal(false)}>
                    <Minus size={24} color={colors.text} style={{ transform: [{ rotate: '45deg' }] }} />
                  </TouchableOpacity>
                </View>
                <View style={styles.guaranteeItem}>
                  <ShieldCheck size={24} color={colors.primary} />
                  <View style={styles.guaranteeTextContainer}>
                    <Text style={styles.guaranteeTitle}>Authentic Guarantee</Text>
                    <Text style={styles.guaranteeDesc}>100% authentic or 10x money back refund.</Text>
                  </View>
                </View>
                <View style={styles.guaranteeItem}>
                  <Truck size={24} color={colors.primary} />
                  <View style={styles.guaranteeTextContainer}>
                    <Text style={styles.guaranteeTitle}>Free Shipping</Text>
                    <Text style={styles.guaranteeDesc}>Enjoy free shipping on all orders over ₹500.</Text>
                  </View>
                </View>
                <View style={styles.guaranteeItem}>
                  <Store size={24} color={colors.primary} />
                  <View style={styles.guaranteeTextContainer}>
                    <Text style={styles.guaranteeTitle}>7-Day Return</Text>
                    <Text style={styles.guaranteeDesc}>Easy returns within 7 days of receiving your item.</Text>
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity>
            <Share2 size={24} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 16 }}>
            <ShoppingBag size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {product.videoUrl ? (
          <Video
            source={{ uri: product.videoUrl }}
            style={styles.productImage}
            useNativeControls
            resizeMode={ResizeMode.COVER}
            isLooping
            shouldPlay={false} // Auto-play might be annoying, let user click play
          />
        ) : (
          <Image source={{ uri: product.imageUrl || product.images?.[0] || 'https://via.placeholder.com/400' }} style={styles.productImage} />
        )}

        <View style={styles.infoSection}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.originalPrice && (
              <>
                <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                  </Text>
                </View>
              </>
            )}
          </View>

          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.statsRow}>
            <View style={styles.rating}>
              <Star size={16} color="#FFD700" fill="#FFD700" />
              <Text style={styles.ratingText}>{product.rating || 4.5}</Text>
            </View>
            <Text style={styles.sold}>{product.soldCount || 100}+ sold</Text>
            <TouchableOpacity>
              <Heart size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Service Guarantee */}
        <TouchableOpacity style={styles.serviceRow} onPress={() => setShowServiceModal(true)}>
          <View style={styles.serviceItem}>
            <ShieldCheck size={14} color={colors.textSecondary} />
            <Text style={styles.serviceText}>Authentic Guarantee</Text>
          </View>
          <View style={styles.serviceItem}>
            <Truck size={14} color={colors.textSecondary} />
            <Text style={styles.serviceText}>Free Shipping</Text>
          </View>
          <View style={styles.serviceItem}>
            <Store size={14} color={colors.textSecondary} />
            <Text style={styles.serviceText}>7-Day Return</Text>
          </View>
          <ChevronRight size={16} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>

        {/* Shop Info */}
        <View style={styles.shopSection}>
          <Image source={{ uri: product.user?.avatar || 'https://via.placeholder.com/50' }} style={styles.shopAvatar} />
          <View style={styles.shopInfo}>
            <Text style={styles.shopName}>{product.user?.username || 'Official Store'}</Text>
            <Text style={styles.shopFollowers}>12.5K Followers</Text>
          </View>
          <TouchableOpacity
            style={styles.visitButton}
            onPress={() => (navigation as any).navigate('Shop', { shopId: product.user?.id || 'featured_1' })}
          >
            <Text style={styles.visitButtonText}>Visit Store</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Size</Text>
          <View style={styles.sizesRow}>
            {sizes.map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.sizeButton,
                  selectedSize === size && styles.sizeButtonActive,
                ]}
                onPress={() => setSelectedSize(size)}
              >
                <Text
                  style={[
                    styles.sizeText,
                    selectedSize === size && styles.sizeTextActive,
                  ]}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quantity</Text>
          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Minus size={20} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => setQuantity(quantity + 1)}
            >
              <Plus size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {product.description || 'Experience premium quality with our latest collection. Designed for comfort and style.'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
          {reviews.length > 0 ? reviews.map((review: any) => (
            <View key={review.id} style={styles.reviewItem}>
              <View style={styles.reviewHeader}>
                <Image
                  source={{ uri: review.user?.avatar || 'https://via.placeholder.com/50' }}
                  style={styles.reviewAvatar}
                />
                <View style={styles.reviewInfo}>
                  <Text style={styles.reviewerName}>{review.user?.username || 'User'}</Text>
                  <View style={styles.reviewStars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={12}
                        color={star <= (review.rating || 5) ? '#FFD700' : colors.border}
                        fill={star <= (review.rating || 5) ? '#FFD700' : 'transparent'}
                      />
                    ))}
                  </View>
                </View>
              </View>
              <Text style={styles.reviewText}>
                {review.comment || review.content}
              </Text>
            </View>
          )) : (
            <Text style={{ color: colors.textMuted }}>No reviews yet</Text>
          )}
        </View>

        {/* You Might Also Like */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>You Might Also Like</Text>
          <View style={styles.recommendationsGrid}>
            {recommendedProducts.map((item) => (
              <TouchableOpacity key={item.id} style={styles.recommendationCard}>
                <Image source={{ uri: item.imageUrl }} style={styles.recImage} />
                <View style={styles.recContent}>
                  <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.recPrice}>₹{item.price}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* RedNote Style Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.leftActions}>
          <TouchableOpacity
            style={styles.iconAction}
            onPress={() => (navigation as any).navigate('Shop', { shopId: product.user?.id || 'featured_1' })}
          >
            <Store size={22} color={colors.text} />
            <Text style={styles.iconActionText}>Shop</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconAction}
            onPress={() => (navigation as any).navigate('Chat', { user: product.user || { displayName: 'Store Owner' } })}
          >
            <MessageCircle size={22} color={colors.text} />
            <Text style={styles.iconActionText}>Chat</Text>
          </TouchableOpacity>
        </View>

        {/* Capsule Button */}
        <View style={styles.actionCapsule}>
          <TouchableOpacity
            style={styles.addToCartHalf}
            onPress={handleAddToCart}
          >
            <Text style={styles.capsuleTextSecondary}>Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.buyNowHalf}
            onPress={() => {
              addToCartMutation.mutate();
              navigation.navigate('Cart' as never);
            }}
          >
            <Text style={styles.capsuleTextPrimary}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  },
  headerRight: {
    flexDirection: 'row',
  },
  productImage: {
    width: width,
    height: width,
  },
  infoSection: {
    padding: 16,
    backgroundColor: colors.card,
    marginBottom: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
  },
  originalPrice: {
    fontSize: 16,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 12,
  },
  discountBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 12,
  },
  discountText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  ratingText: {
    marginLeft: 4,
    color: colors.text,
    fontWeight: '500',
  },
  sold: {
    flex: 1,
    color: colors.textMuted,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    gap: 12,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  serviceText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  shopSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    marginBottom: 8,
  },
  shopAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shopInfo: {
    flex: 1,
    marginLeft: 12,
  },
  shopName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  shopFollowers: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  visitButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  visitButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  section: {
    padding: 16,
    backgroundColor: colors.card,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  sizesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sizeButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sizeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  sizeText: {
    color: colors.text,
    fontWeight: '500',
  },
  sizeTextActive: {
    color: colors.primary,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginHorizontal: 20,
  },
  description: {
    color: colors.textSecondary,
    lineHeight: 22,
  },
  reviewItem: {
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  reviewInfo: {
    marginLeft: 10,
  },
  reviewerName: {
    fontWeight: '500',
    color: colors.text,
  },
  reviewStars: {
    flexDirection: 'row',
    marginTop: 2,
  },
  reviewText: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  leftActions: {
    flexDirection: 'row',
    marginRight: 12,
    gap: 16,
    paddingLeft: 4,
  },
  iconAction: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionText: {
    fontSize: 10,
    color: colors.text,
    marginTop: 4,
    fontWeight: '500',
  },
  actionCapsule: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  addToCartHalf: {
    flex: 1,
    backgroundColor: '#333', // Dark Gray for secondary action
    justifyContent: 'center',
    alignItems: 'center',
  },
  buyNowHalf: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  capsuleTextSecondary: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  capsuleTextPrimary: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  guaranteeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  guaranteeTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  guaranteeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  guaranteeDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  // Recommendations Styles
  recommendationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  recommendationCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  recImage: {
    width: '100%',
    height: 150,
    backgroundColor: colors.surface,
  },
  recContent: {
    padding: 8,
  },
  recName: {
    fontSize: 13,
    color: colors.text,
    marginBottom: 4,
  },
  recPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  rupeeSymbol: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
});
