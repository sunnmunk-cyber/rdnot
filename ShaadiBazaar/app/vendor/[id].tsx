import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
  Alert,
  Share
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import {
  Heart,
  Star,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Share2,
  Check,
  MessageCircle,
  FileText
} from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Icon from "@/components/Icon";
import ReviewsTab from "@/components/ReviewsTab";
import RequestQuoteModal, { QuoteRequest } from "@/components/RequestQuoteModal";
import { FontWeight } from '@/types/styles';
import type { Vendor } from '@/types/vendor';

const { width } = Dimensions.get("window");

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { vendors, favoriteVendors, toggleFavoriteVendor, initialize } = useWeddingStore();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedTab, setSelectedTab] = useState("about");
  const [localIsFavorite, setLocalIsFavorite] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  const vendor = vendors.find(v => v.id === id);

  // Initialize store and set local favorite state
  useEffect(() => {
    initialize();
  }, []);

  // Update local favorite state when store changes
  useEffect(() => {
    const isFav = favoriteVendors.includes(vendor?.id || "");
    setLocalIsFavorite(isFav);
    console.log('Vendor ID:', vendor?.id);
    console.log('Favorite Vendors:', favoriteVendors);
    console.log('Is Favorite:', isFav);
  }, [favoriteVendors, vendor?.id]);

  if (!vendor) {
    return (
      <View style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>Vendor not found</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          variant="outline"
        />
      </View>
    );
  }

  const handleCall = () => {
    Linking.openURL(`tel:${vendor.contact.phone}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${vendor.contact.email}`);
  };



  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${vendor.name} on ShaadiBazaar! ${vendor.description}`,
        url: `https://shaadibazaar.com/vendor/${vendor.id}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Unable to share at this time');
    }
  };

  const handleNextImage = () => {
    if (currentImageIndex < vendor.gallery.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    } else {
      setCurrentImageIndex(0);
    }
  };

  const handlePrevImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    } else {
      setCurrentImageIndex(vendor.gallery.length - 1);
    }
  };

  const handleBookNow = () => {
    router.push(`/booking/${vendor.id}` as any);
  };

  // Placeholder review functions - these will be implemented with the store
  const handleLoadReviews = async (vendorId: string) => {
    // TODO: Implement with store
    return [];
  };

  const handleSubmitReview = async (review: any) => {
    // TODO: Implement with store
    console.log('Submit review:', review);
  };

  const handleUpdateReview = async (reviewId: string, review: any) => {
    // TODO: Implement with store
    console.log('Update review:', reviewId, review);
  };

  const handleDeleteReview = async (reviewId: string) => {
    // TODO: Implement with store
    console.log('Delete review:', reviewId);
  };

  const handleVoteHelpful = async (reviewId: string, helpful: boolean) => {
    // TODO: Implement with store
    console.log('Vote helpful:', reviewId, helpful);
  };

  const handleSubmitQuote = async (quoteData: QuoteRequest) => {
    // TODO: Implement with backend API
    // For now, just log and simulate success
    console.log('Quote request submitted:', quoteData);
    
    // In production, this would:
    // 1. Send to your backend API
    // 2. Backend charges vendor for the lead
    // 3. Backend sends email/notification to vendor
    // 4. Store inquiry in database
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Close modal after successful submission
    setShowQuoteModal(false);
  };

  const renderTabContent = () => {
    switch (selectedTab) {
      case "about":
        return (
          <View style={styles.tabContent}>
            <Text style={styles.description}>{vendor.description}</Text>

            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Features</Text>
              {vendor.features.map(feature => (
                <View key={feature.id} style={styles.featureItem}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                  </View>
                ))}
              </View>

            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Services</Text>
              {vendor.services.map(service => (
                <View key={service.id} style={styles.serviceItem}>
                  <Text style={styles.serviceTitle}>• {service.title}</Text>
                </View>
              ))}
            </View>
          </View>
        );
      case "packages":
        return (
          <View style={styles.tabContent}>
            {vendor.packages.map(pkg => (
              <Card key={pkg.id} style={styles.packageCard}>
                <Text style={styles.packageTitle}>{pkg.title}</Text>
                <Text style={styles.packagePrice}>{pkg.price}</Text>
              <View style={styles.packageFeatures}>
                  {pkg.features.map((feature, index) => (
                    <View key={index} style={styles.packageFeatureItem}>
                      <Text style={styles.packageFeatureText}>• {feature}</Text>
          </View>
                  ))}
                </View>
                <Button
                  title="Select Package"
                  onPress={handleBookNow}
                  variant="outline"
                />
              </Card>
            ))}
          </View>
        );
      case "reviews":
        return (
          <ReviewsTab
            vendor={vendor}
            userId="demo-user-123" // TODO: Get from auth context
            onLoadReviews={handleLoadReviews}
            onSubmitReview={handleSubmitReview}
            onUpdateReview={handleUpdateReview}
            onDeleteReview={handleDeleteReview}
            onVoteHelpful={handleVoteHelpful}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: vendor.name,
          headerStyle: {
            backgroundColor: '#001F3F',
          },
          headerTitleStyle: {
            color: '#FFFFFF',
          },
          headerTintColor: '#FFFFFF',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)/vendors')} style={{ marginLeft: 8 }}>
              <Icon icon={ChevronLeft} size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={[styles.headerButtons, { marginRight: 16 }]}>
              <TouchableOpacity
                onPress={async () => {
                  console.log('Heart button pressed for vendor:', vendor.id);
                  
                  // Toggle UI immediately
                  const newState = !localIsFavorite;
                  setLocalIsFavorite(newState);
                  
                  try {
                    // Save to database
                    const result = await toggleFavoriteVendor(vendor.id);
                    console.log('Toggle result:', result);
                    
                    if (result.success) {
                      Alert.alert('Success!', newState ? 'Added to favorites' : 'Removed from favorites');
                    } else {
                      // Revert UI on error
                      setLocalIsFavorite(!newState);
                      Alert.alert('Error', 'Could not save favorite');
                    }
                  } catch (error) {
                    console.error('Favorite error:', error);
                    // Revert UI on error
                    setLocalIsFavorite(!newState);
                    Alert.alert('Error', 'Something went wrong');
                  }
                }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Heart
                  size={24}
                  color={localIsFavorite ? "#FF6B6B" : "#FFFFFF"}
                  fill={localIsFavorite ? "#FF6B6B" : "none"}
                  strokeWidth={2}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleShare}
                style={styles.headerButton}
              >
                <Icon icon={Share2} size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: vendor.gallery[currentImageIndex] }}
            style={styles.image}
            resizeMode="cover"
          />
          
          {/* Photo Counter */}
          <View style={styles.photoCounter}>
            <Text style={styles.photoCounterText}>
              {currentImageIndex + 1}/{vendor.gallery.length}
            </Text>
          </View>

          {/* Verified Badge */}
          {vendor.verified && (
            <View style={styles.verifiedBadge}>
              <Icon icon={Check} size={14} color={Colors.light.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}

          {vendor.gallery.length > 1 && (
            <>
            <TouchableOpacity
                style={[styles.imageNavButton, styles.prevButton]}
              onPress={handlePrevImage}
            >
                <Icon icon={ChevronLeft} size={24} color={Colors.light.background} />
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.imageNavButton, styles.nextButton]}
              onPress={handleNextImage}
            >
                <Icon icon={ChevronRight} size={24} color={Colors.light.background} />
            </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.content}>
          {/* Pull handle indicator */}
          <View style={styles.pullHandle} />
          
          <View style={styles.header}>
            <View style={styles.ratingContainer}>
              <Star
                size={16}
                color={Colors.light.secondary}
                fill={Colors.light.secondary}
                strokeWidth={1.5}
              />
              <Text style={styles.rating}>{vendor.rating}</Text>
              <Text style={styles.reviewCount}>({vendor.reviewCount} reviews)</Text>
            </View>
          <View style={styles.locationContainer}>
              <MapPin size={16} color={Colors.light.textLight} strokeWidth={1.5} />
            <Text style={styles.location}>
              {typeof vendor.location === 'object'
                ? `${vendor.location.city}, ${vendor.location.state}`
                : vendor.location
              }
            </Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.primaryActionButton]}
              onPress={() => setShowQuoteModal(true)}
            >
              <FileText size={20} color="#FFFFFF" strokeWidth={2} />
              <Text style={[styles.actionButtonText, styles.primaryActionButtonText]}>Request Quote</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push(`/chat/${vendor.id}` as any)}
            >
              <MessageCircle size={20} color={Colors.light.primary} strokeWidth={2} />
              <Text style={styles.actionButtonText}>Message</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, selectedTab === "about" && styles.activeTab]}
              onPress={() => setSelectedTab("about")}
            >
              <Text style={[
                styles.tabText,
                selectedTab === "about" && styles.activeTabText
              ]}>About</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, selectedTab === "packages" && styles.activeTab]}
              onPress={() => setSelectedTab("packages")}
            >
              <Text style={[
                styles.tabText,
                selectedTab === "packages" && styles.activeTabText
              ]}>Packages</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, selectedTab === "reviews" && styles.activeTab]}
              onPress={() => setSelectedTab("reviews")}
            >
              <Text style={[
                styles.tabText,
                selectedTab === "reviews" && styles.activeTabText
              ]}>Reviews ({vendor.reviewCount})</Text>
            </TouchableOpacity>
        </View>

        {renderTabContent()}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Starting from</Text>
          <Text style={styles.price}>{vendor.priceRange}</Text>
        </View>
          <Button
            title="Book Now"
            onPress={handleBookNow}
          style={styles.bookButton}
          />
        </View>

      {/* Request Quote Modal */}
      <RequestQuoteModal
        visible={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        vendorName={vendor.name}
        vendorId={vendor.id}
        onSubmit={handleSubmitQuote}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: 16,
  },
  imageContainer: {
    position: 'relative',
    height: 425,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageNavButton: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  prevButton: {
    left: 16,
  },
  nextButton: {
    right: 16,
  },
  photoCounter: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  photoCounterText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600' as FontWeight,
  },
  verifiedBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verifiedText: {
    color: Colors.light.success,
    fontSize: Typography.fontSizes.xs,
    fontWeight: '600' as FontWeight,
  },
  content: {
    marginTop: -30,
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 8,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  pullHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  header: {
    marginBottom: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginLeft: 4,
  },
  reviewCount: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    marginLeft: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    marginLeft: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.light.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  primaryActionButton: {
    backgroundColor: Colors.light.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  actionButtonText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    fontWeight: '500' as FontWeight,
  },
  primaryActionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600' as FontWeight,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.light.primary,
  },
  tabText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
  },
  activeTabText: {
    color: Colors.light.primary,
    fontWeight: "600" as FontWeight,
  },
  tabContent: {
    paddingTop: 16,
  },
  description: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    lineHeight: 24,
    marginBottom: 24,
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 16,
  },
  featureItem: {
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  serviceItem: {
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    lineHeight: 22,
  },
  packageCard: {
    marginBottom: 16,
  },
  packageTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 8,
  },
  packagePrice: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "700" as FontWeight,
    color: Colors.light.primary,
    marginBottom: 16,
  },
  packageFeatures: {
    marginBottom: 16,
  },
  packageFeatureItem: {
    marginBottom: 6,
  },
  packageFeatureText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  price: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "700" as FontWeight,
    color: Colors.light.primary,
  },
  bookButton: {
    flex: 1,
    marginLeft: 16,
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  notFoundText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 16,
  },
});