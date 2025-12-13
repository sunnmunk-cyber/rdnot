import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  ImageStyle,
  Modal,
  TextInput,
  Platform,
  Alert,
  ActivityIndicator,
  Animated,
  FlatList
} from "react-native";
import {
  Calendar,
  MapPin,
  Settings,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Camera,
  Heart,
  Star,
  Menu
} from "lucide-react-native";
import VendorCard from "@/components/VendorCard";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import Card from "@/components/Card";
import Icon from "@/components/Icon";
import { FontWeight } from '@/types/styles';
import { pickAndUploadProfileImage } from '@/services/imageUpload';
import { useRouter, useNavigation, useFocusEffect } from "expo-router";

export default function ProfileScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { weddingDetails, setWeddingDetails, updateProfileImage, vendors, favoriteVendors, initialize, toggleFavoriteVendor, loading } = useWeddingStore();

  // Set header right button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          style={{ marginRight: 16, padding: 4 }}
          onPress={() => setMenuModalVisible(true)}
        >
          <Menu size={24} color="#FFFFFF" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  // Initialize store to ensure data is loaded
  React.useEffect(() => {
    const loadData = async () => {
      console.log('Profile - Initializing store...');
      await initialize();
      console.log('Profile - Store initialized');
    };
    loadData();
  }, []);

  // Refresh data when screen comes into focus (e.g., returning from favorites page)
  useFocusEffect(
    React.useCallback(() => {
      // Refresh favorites data when returning to profile
      const refreshData = async () => {
        if (favoriteVendors.length > 0) {
          console.log('Profile - Refreshing favorites data on focus');
          // The store state is already reactive, but we can trigger a re-render
          // by calling initialize again if needed
        }
      };
      refreshData();
    }, [favoriteVendors.length])
  );

  // Extract wedding details with fallbacks
  const coupleName = weddingDetails?.coupleName || "Your Wedding";
  const weddingDate = weddingDetails?.weddingDate || new Date().toISOString();
  const weddingLocation = weddingDetails?.weddingLocation || "Location TBD";

  const MENU_ITEMS = [
    {
      id: "settings",
      title: "Settings",
      icon: Settings,
      color: "#6B7280", // Simple gray outline
    },
    {
      id: "notifications",
      title: "Notifications",
      icon: Bell,
      color: "#6B7280", // Simple gray outline
    },
    {
      id: "help",
      title: "Help & Support",
      icon: HelpCircle,
      color: "#6B7280", // Simple gray outline
    },
    {
      id: "logout",
      title: "Log Out",
      icon: LogOut,
      color: "#EF4444", // Red outline for logout
    },
  ];

  const [profileImage, setProfileImage] = useState("https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1296&q=80");
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editDetails, setEditDetails] = useState({
    coupleName: weddingDetails?.coupleName || '',
    weddingDate: weddingDetails?.weddingDate || '',
    weddingLocation: weddingDetails?.weddingLocation || '',
  });
  const [saving, setSaving] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const contentSlideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(contentSlideAnim, {
      toValue: imageLoading ? -80 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [imageLoading]);

  const handlePickImage = async () => {
    try {
      setImageLoading(true);

      // For testing purposes, using a mock user ID
      const userId = 'demo-user-123';

      const result = await pickAndUploadProfileImage(userId);

      if (result.success && result.imageUrl) {
        // Update local state with new image
        setProfileImage(result.imageUrl);

        // Update in store (testing mode - no authentication required)
        const storeResult = await updateProfileImage(result.imageUrl);

        if (storeResult.success) {
          Alert.alert('Success', 'Profile picture updated successfully!');
        } else {
          Alert.alert('Warning', 'Image selected but not saved to profile');
        }
      } else {
        Alert.alert('Error', result.error || 'Failed to select image');
      }
    } catch (error) {
      console.error('Image upload error:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setImageLoading(false);
    }
  };

  const handleEditDetails = async () => {
    setSaving(true);
    await setWeddingDetails({
      ...editDetails,
      totalBudget: weddingDetails?.totalBudget || 0,
      // Optionally add profileImage if you want to persist it
    });
    setSaving(false);
    setEditModalVisible(false);
  };

  const handleMenuAction = (id: string) => {
    setMenuModalVisible(false);
    if (id === 'settings') router.push('/settings');
    else if (id === 'notifications') router.push('/notifications');
    else if (id === 'help') router.push('/help');
    else if (id === 'logout') router.replace('/auth/login'); // Add logout logic if needed
  };

  const handleFavoritesHeaderPress = () => {
    try {
      if (favoriteVendors.length > 0) {
        router.push('/favorites');
      } else {
        router.push('/(tabs)/vendors'); // Browse vendors if no favorites
      }
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback to vendors page if favorites navigation fails
      router.push('/(tabs)/vendors');
    }
  };

  // Get favorite vendors grouped by category with display limits for profile
  const favoriteVendorsByCategory = React.useMemo(() => {
    const favoriteVendorsList = vendors.filter(vendor => 
      favoriteVendors.includes(vendor.id)
    );

    const groupedByCategory = favoriteVendorsList.reduce((acc, vendor) => {
      const category = vendor.category;
      const existingCategory = acc.find(item => item.category === category);
      
      if (existingCategory) {
        existingCategory.vendors.push(vendor);
      } else {
        acc.push({
          category,
          vendors: [vendor]
        });
      }
      
      return acc;
    }, [] as { category: string; vendors: typeof vendors }[]);

    // Apply display limits for profile: max 2 categories, max 3 vendors per category
    return groupedByCategory
      .slice(0, 2) // Show maximum 2 categories
      .map(categoryGroup => ({
        ...categoryGroup,
        vendors: categoryGroup.vendors.slice(0, 3) // Show maximum 3 vendors per category
      }));
  }, [vendors, favoriteVendors]);

  // Calculate total favorites and determine if "View All" button should show
  const totalFavorites = favoriteVendors.length;
  const displayedVendorsCount = favoriteVendorsByCategory.reduce((count, category) => count + category.vendors.length, 0);
  const shouldShowViewAll = totalFavorites > displayedVendorsCount;

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: profileImage }}
              style={styles.profileImage as ImageStyle}
            />
            <View style={[styles.imageLoadingOverlay, { opacity: imageLoading ? 1 : 0 }]}>
              <ActivityIndicator size="large" color={Colors.light.primary} />
            </View>
            <TouchableOpacity 
              style={styles.editImageButton} 
              onPress={handlePickImage}
              disabled={imageLoading}
            >
              <Icon icon={Camera} size={16} color={Colors.light.background} />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{coupleName}</Text>

          <View style={styles.weddingInfoContainer}>
            <View style={styles.weddingInfoItem}>
              <Calendar size={16} color={Colors.light.textLight} strokeWidth={1.5} />
              <Text style={styles.weddingInfoText}>
                {new Date(weddingDate).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
              </Text>
            </View>
            <View style={styles.weddingInfoItem}>
              <MapPin size={16} color={Colors.light.textLight} strokeWidth={1.5} />
              <Text style={styles.weddingInfoText}>{weddingLocation}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.editProfileButton} onPress={() => setEditModalVisible(true)}>
            <Text style={styles.editProfileText}>Edit Wedding Details</Text>
          </TouchableOpacity>
        </View>

        {/* Wedding Stats */}
        <Card variant="elevated" style={styles.statsCard}>
        <Text style={styles.statsTitle}>Wedding Overview</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {Math.max(0, Math.ceil((new Date(weddingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
            </Text>
            <Text style={styles.statLabel}>Days Left</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {useWeddingStore.getState().checklistItems?.filter(item => item.completed).length || 0}
            </Text>
            <Text style={styles.statLabel}>Tasks Done</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {useWeddingStore.getState().vendors?.length || 0}
            </Text>
            <Text style={styles.statLabel}>Vendors</Text>
          </View>
        </View>
      </Card>

      {/* Budget Overview */}
      <Card variant="elevated" style={styles.statsCard}>
        <Text style={styles.statsTitle}>Budget Overview</Text>
        <View style={styles.budgetContainer}>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Total Budget</Text>
            <Text style={styles.budgetValue}>
              ₹{((weddingDetails?.totalBudget || 0) / 100000).toFixed(1)}L
            </Text>
          </View>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>Total Spent</Text>
            <Text style={[styles.budgetValue, styles.spentValue]}>
              ₹{(
                (useWeddingStore.getState().budgetItems?.reduce((sum, item) => sum + item.spent, 0) || 0) / 100000
              ).toFixed(1)}L
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: `${Math.min(100, 
                    ((useWeddingStore.getState().budgetItems?.reduce((sum, item) => sum + item.spent, 0) || 0) / 
                    (weddingDetails?.totalBudget || 1)) * 100
                  )}%` 
                }
              ]} 
            />
          </View>
        </View>
      </Card>

      {/* Favorite Vendors */}
      <Card variant="elevated" style={styles.statsCard}>
        <TouchableOpacity 
          style={styles.favoritesHeader}
          onPress={() => handleFavoritesHeaderPress()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={favoriteVendors.length > 0 ? "View all favorite vendors" : "Browse vendors"}
        >
          <View style={styles.favoritesHeaderContent}>
            <Text style={styles.statsTitle}>
              Favorite Vendors {favoriteVendors.length > 0 && `(${favoriteVendors.length})`}
            </Text>
            {favoriteVendors.length > 0 && (
              <ChevronRight size={20} color={Colors.light.textLight} />
            )}
          </View>
        </TouchableOpacity>
        

        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
            <Text style={styles.loadingText}>Loading your favorites...</Text>
          </View>
        ) : favoriteVendorsByCategory.length > 0 ? (
          <View style={styles.favoritesContainer}>
            {favoriteVendorsByCategory.map(category => (
              <View key={category.category} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>{category.category}</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.vendorScrollView}
                  contentContainerStyle={styles.vendorScrollContent}
                >
                  {category.vendors.map(vendor => (
                    <View key={vendor.id} style={styles.favoriteVendorCardContainer}>
                      <VendorCard
                        vendor={vendor}
                        onPress={() => {
                          try {
                            router.push({
                              pathname: "/vendor/[id]",
                              params: { id: vendor.id }
                            } as any);
                          } catch (error) {
                            console.error('Vendor navigation error:', error);
                            // Could show an alert or toast here
                          }
                        }}
                      />
                    </View>
                  ))}
                </ScrollView>
              </View>
            ))}
            {shouldShowViewAll && (
              <TouchableOpacity 
                style={styles.viewAllButton}
                onPress={() => router.push('/favorites')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="View all favorite vendors"
              >
                <Text style={styles.viewAllButtonText}>View All Favorites</Text>
                <ChevronRight size={16} color={Colors.light.primary} />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.noFavoritesContainer}>
            <Heart size={48} color="#FF6B6B" fill="#FF6B6B" />
            <Text style={styles.noFavoritesText}>No favorite vendors yet</Text>
            <Text style={styles.noFavoritesSubtext}>
              Start exploring vendors and tap the heart icon to add them to your favorites
            </Text>
            <TouchableOpacity 
              style={styles.browseFavoritesButton}
              onPress={() => router.push('/(tabs)/vendors')}
            >
              <Text style={styles.browseFavoritesButtonText}>Browse Vendors</Text>
            </TouchableOpacity>
          </View>
        )}
      </Card>

        {/* App Info */}
        <View style={styles.appInfoContainer}>
          <Text style={styles.appVersion}>ShaadiBazaar v1.0.0</Text>
          <Text style={styles.appCopyright}>© 2023 ShaadiBazaar. All rights reserved.</Text>
        </View>
      </ScrollView>

      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Wedding Details</Text>
            <TextInput
              style={styles.input}
              placeholder="Couple Name"
              value={editDetails.coupleName}
              onChangeText={text => setEditDetails(d => ({ ...d, coupleName: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Wedding Date (YYYY-MM-DD)"
              value={editDetails.weddingDate}
              onChangeText={text => setEditDetails(d => ({ ...d, weddingDate: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Wedding Location"
              value={editDetails.weddingLocation}
              onChangeText={text => setEditDetails(d => ({ ...d, weddingLocation: text }))}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: Colors.light.backgroundAlt }]} onPress={() => setEditModalVisible(false)}>
                <Text style={{ color: Colors.light.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: Colors.light.primary }]} onPress={handleEditDetails} disabled={saving}>
                <Text style={{ color: Colors.light.background }}>{saving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Menu Modal */}
      <Modal
        visible={menuModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setMenuModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.menuModalOverlay}
          activeOpacity={1}
          onPress={() => setMenuModalVisible(false)}
        >
          <View style={styles.menuModalContent}>
            {MENU_ITEMS.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuModalItem,
                  index === MENU_ITEMS.length - 1 && styles.lastMenuItem
                ]}
                onPress={() => handleMenuAction(item.id)}
              >
                <View style={styles.menuModalItemLeft}>
                  <item.icon size={20} color={item.color} strokeWidth={1.5} />
                  <Text
                    style={[
                      styles.menuModalItemText,
                      item.id === "logout" && styles.logoutText,
                    ]}
                  >
                    {item.title}
                  </Text>
                </View>
                <ChevronRight size={16} color={Colors.light.textLight} strokeWidth={1.5} />
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.light.background,
    padding: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  profileImageContainer: {
    position: "relative",
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: Colors.light.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  imageLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  editImageButton: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: Colors.light.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.light.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  profileName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "700",
    color: Colors.light.text,
    marginBottom: 8,
  },
  weddingInfoContainer: {
    marginBottom: 16,
  },
  weddingInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  weddingInfoText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    marginLeft: 8,
  },
  editProfileButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: 20,
  },
  editProfileText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.primary,
    fontWeight: "500",
  },
  statsCard: {
    margin: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  statsTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 8,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "700",
    color: Colors.light.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.light.border,
  },
  budgetContainer: {
    gap: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetLabel: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  budgetValue: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '700' as FontWeight,
    color: Colors.light.text,
  },
  spentValue: {
    color: Colors.light.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  menuContainer: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuItemText: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "500" as FontWeight,
    color: Colors.light.text,
    marginLeft: 12,
  },
  logoutText: {
    color: Colors.light.error,
  },
  appInfoContainer: {
    alignItems: "center",
    padding: 16,
    marginBottom: 24,
  },
  appVersion: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    textAlign: "center",
  },
  userName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
  },
  userEmail: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "500" as FontWeight,
    color: Colors.light.textLight,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    elevation: 4,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600',
    marginBottom: 16,
    color: Colors.light.text,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 8,
    padding: Platform.OS === 'ios' ? 14 : 10,
    marginBottom: 12,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    backgroundColor: Colors.light.backgroundAlt,
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginHorizontal: 4,
  },

  favoritesContainer: {
    gap: 20,
  },
  categorySection: {
    marginBottom: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 12,
  },
  vendorScrollView: {
    marginHorizontal: -16,
  },
  vendorScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  favoriteVendorCardContainer: {
    width: 280,
  },
  noFavoritesContainer: {
    alignItems: 'center',
    padding: 32,
  },
  noFavoritesText: {
    fontSize: 16,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginTop: 16,
    marginBottom: 8,
  },
  noFavoritesSubtext: {
    fontSize: 14,
    color: Colors.light.textLight,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  browseFavoritesButton: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  browseFavoritesButtonText: {
    fontSize: 14,
    fontWeight: '600' as FontWeight,
    color: '#FFFFFF',
  },
  menuModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 16,
  },
  menuModalContent: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  menuModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  menuModalItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuModalItemText: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '500' as FontWeight,
    color: Colors.light.text,
    marginLeft: 12,
  },
  favoritesHeader: {
    marginBottom: 16,
  },
  favoritesHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: 8,
    backgroundColor: Colors.light.backgroundAlt,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  viewAllButtonText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600' as FontWeight,
    color: Colors.light.primary,
    marginRight: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    marginTop: 12,
  },
});