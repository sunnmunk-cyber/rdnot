import React, { useState, useEffect, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
  Pressable,
  Dimensions
} from "react-native";
import { useRouter, useNavigation } from "expo-router";
import { Search, Filter, X, MapPin, Calendar, Star, ChevronDown, Grid, List, Building, Flower, Sparkles, Utensils, Camera, MoreHorizontal } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import VendorCard from "@/components/VendorCard";
import { Vendor } from "@/types/vendor";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import { FontWeight } from "@/types/styles";

// Category icon mapping
const categoryIconMap: Record<string, any> = {
  'venue': Building,
  'venues': Building,
  'decoration': Flower,
  'decor': Flower,
  'makeup': Sparkles,
  'beauty': Sparkles,
  'catering': Utensils,
  'photography': Camera,
  'mehendi artist': Sparkles,
  'mehendi': Sparkles,
  'default': MoreHorizontal,
};

const countries = [
  { code: 'IN', name: 'India' },
  { code: 'US', name: 'United States' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'CA', name: 'Canada' }
];

const citiesByCountry: Record<string, string[]> = {
  'IN': ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow"],
  'US': ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"],
  'UK': ["London", "Birmingham", "Manchester", "Glasgow", "Liverpool", "Leeds", "Sheffield", "Edinburgh", "Bristol", "Cardiff"],
  'AU': ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Newcastle", "Canberra", "Sunshine Coast", "Wollongong"],
  'CA': ["Toronto", "Montreal", "Vancouver", "Calgary", "Edmonton", "Ottawa", "Winnipeg", "Quebec City", "Hamilton", "Kitchener"]
};

const priceRanges = ["₹50k - ₹2L", "₹2L - ₹5L", "₹5L+"];
const ratings = ["4+", "4.5+", "4.8+"];

export default function VendorsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { vendors, favoriteVendors } = useWeddingStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>(vendors);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  // Generate dynamic categories from vendor data
  const categories = React.useMemo(() => {
    const categoryCount: Record<string, number> = {};
    
    vendors.forEach(vendor => {
      const cat = vendor.category.toLowerCase();
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });

    // Convert to array and sort by count
    const sortedCategories = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => {
        const normalizedCat = category.toLowerCase();
        const icon = categoryIconMap[normalizedCat] || categoryIconMap['default'];
        
        return {
          id: normalizedCat,
          name: category.charAt(0).toUpperCase() + category.slice(1),
          icon,
          count
        };
      });

    return sortedCategories;
  }, [vendors]);

  // Filter states
  const [selectedCountry, setSelectedCountry] = useState<string>("IN");
  const [selectedCity, setSelectedCity] = useState<string>("Mumbai");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | null>(null);
  const [selectedRating, setSelectedRating] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedPriceRange) count++;
    if (selectedRating) count++;
    if (verifiedOnly) count++;
    if (selectedCountry !== "IN" || selectedCity !== "Mumbai") count++;
    return count;
  };

  // Set header buttons
  useLayoutEffect(() => {
    const activeCount = getActiveFilterCount();
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
          >
            {viewMode === "grid" ? (
              <List size={20} color="#FFFFFF" />
            ) : (
              <Grid size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowSearchModal(true)}
          >
            <Search size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={20} color="#FFFFFF" />
            {activeCount > 0 && (
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>{activeCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, selectedPriceRange, selectedRating, verifiedOnly, selectedCountry, selectedCity]);

  // Check if we should show only favorites (from navigation params)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Filter vendors based on search and filters
  useEffect(() => {
    let filtered = [...vendors];

    // Favorites only filter (if coming from profile)
    if (showFavoritesOnly) {
      filtered = filtered.filter(vendor => favoriteVendors.includes(vendor.id));
    }

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(vendor =>
        vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vendor.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vendor.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(vendor =>
        vendor.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Location filter
    if (selectedCity) {
      filtered = filtered.filter(vendor =>
        vendor.location.city === selectedCity ||
        vendor.location.state === selectedCity
      );
    }

    // Price range filter
    if (selectedPriceRange) {
      filtered = filtered.filter(vendor => {
        const vendorPrice = parseInt(vendor.priceRange.replace(/[^0-9]/g, ''));
        const filterPrice = parseInt(selectedPriceRange.replace(/[^0-9]/g, ''));
        return vendorPrice >= filterPrice;
      });
    }

    // Rating filter
    if (selectedRating) {
      const minRating = parseFloat(selectedRating);
      filtered = filtered.filter(vendor => vendor.rating >= minRating);
    }

    // Verified only filter
    if (verifiedOnly) {
      filtered = filtered.filter(vendor => vendor.availability);
    }

    setFilteredVendors(filtered);
  }, [vendors, favoriteVendors, showFavoritesOnly, searchQuery, selectedCategory, selectedCity, selectedPriceRange, selectedRating, verifiedOnly]);

  const navigateToVendor = (vendor: Vendor) => {
    router.push({
      pathname: "/vendor/[id]",
      params: { id: vendor.id }
    } as never);
  };

  const resetFilters = () => {
    setSelectedCountry("IN");
    setSelectedCity("Mumbai");
    setSelectedPriceRange(null);
    setSelectedRating(null);
    setVerifiedOnly(false);
  };

  // Handle country change and reset city
  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    const cities = citiesByCountry[countryCode];
    if (cities && cities.length > 0) {
      setSelectedCity(cities[0]); // Set first city as default
    }
    setShowCountryDropdown(false);
    setShowCityDropdown(false);
  };



  // Compact Categories
  const renderCategories = () => (
    <View style={styles.categoriesContainer}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(item => {
          const IconComponent = item.icon;
          const isSelected = selectedCategory === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.categoryChip,
                isSelected && styles.selectedCategoryChip
              ]}
              onPress={() => setSelectedCategory(isSelected ? null : item.id)}
            >
              <IconComponent 
                size={16} 
                color={isSelected ? Colors.light.background : Colors.light.text} 
              />
              <Text style={[
                styles.categoryText,
                isSelected && styles.selectedCategoryText
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View style={styles.vendorCountContainer}>
        <Text style={styles.vendorCount}>
          {showFavoritesOnly ? 'Favorite ' : ''}{filteredVendors.length} {filteredVendors.length === 1 ? 'vendor' : 'vendors'}
        </Text>
        {showFavoritesOnly && (
          <TouchableOpacity 
            onPress={() => setShowFavoritesOnly(false)}
            style={styles.showAllButton}
          >
            <Text style={styles.showAllText}>Show All</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );



  // Vendor List/Grid
  const renderVendors = () => (
    <FlatList
      data={filteredVendors}
      numColumns={viewMode === "grid" ? 2 : 1}
      key={viewMode} // Force re-render when view mode changes
      renderItem={({ item }) => (
        <TouchableOpacity
          style={viewMode === "grid" ? styles.gridItem : styles.listItem}
          onPress={() => navigateToVendor(item)}
        >
          <VendorCard
            vendor={item}
            onPress={navigateToVendor}
          />
        </TouchableOpacity>
      )}
      contentContainerStyle={styles.vendorList}
      ListEmptyComponent={() => (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No vendors found</Text>
          <Text style={styles.emptyStateSubtext}>Try adjusting your filters</Text>
        </View>
      )}
    />
  );

  return (
    <View style={styles.container}>
      {renderCategories()}
      {renderVendors()}

      {/* Search Modal */}
      <Modal
        visible={showSearchModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSearchModal(false)}
      >
        <View style={styles.searchModalOverlay}>
          <View style={styles.searchModalContent}>
            <View style={styles.searchModalHeader}>
              <Search size={24} color={Colors.light.primary} />
              <Text style={styles.searchModalTitle}>Search Vendors</Text>
              <TouchableOpacity onPress={() => setShowSearchModal(false)}>
                <X size={24} color={Colors.light.textLight} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchInputContainer}>
              <Search size={20} color={Colors.light.textLight} />
              <TextInput
                style={styles.searchModalInput}
                placeholder="Search by name, category..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor={Colors.light.textLight}
                autoFocus
              />
            </View>
            <TouchableOpacity
              style={styles.searchApplyButton}
              onPress={() => setShowSearchModal(false)}
            >
              <Text style={styles.searchApplyText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
    <Modal
      animationType="slide"
      transparent={true}
      visible={showFilterModal}
      onRequestClose={() => setShowFilterModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <X size={24} color={Colors.light.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            {/* Country Dropdown */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Country</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowCountryDropdown(!showCountryDropdown)}
              >
                <Text style={styles.dropdownText}>
                  {countries.find(c => c.code === selectedCountry)?.name || 'Select Country'}
                </Text>
                <ChevronDown 
                  size={20} 
                  color={Colors.light.textLight} 
                  style={[
                    styles.dropdownIcon,
                    showCountryDropdown && styles.dropdownIconRotated
                  ]}
                />
              </TouchableOpacity>
              {showCountryDropdown && (
                <View style={styles.dropdownList}>
                  {countries.map(country => (
                    <TouchableOpacity
                      key={country.code}
                      style={[
                        styles.dropdownItem,
                        selectedCountry === country.code && styles.selectedDropdownItem
                      ]}
                      onPress={() => {
                        handleCountryChange(country.code);
                        setShowCountryDropdown(false);
                      }}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedCountry === country.code && styles.selectedDropdownItemText
                      ]}>
                        {country.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* City Dropdown */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>City</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowCityDropdown(!showCityDropdown)}
              >
                <Text style={styles.dropdownText}>
                  {selectedCity || 'Select City'}
                </Text>
                <ChevronDown 
                  size={20} 
                  color={Colors.light.textLight} 
                  style={[
                    styles.dropdownIcon,
                    showCityDropdown && styles.dropdownIconRotated
                  ]}
                />
              </TouchableOpacity>
              {showCityDropdown && (
                <View style={styles.dropdownList}>
                  <ScrollView 
                    style={styles.cityDropdownContainer}
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {citiesByCountry[selectedCountry]?.map(city => (
                      <TouchableOpacity
                        key={city}
                        style={[
                          styles.dropdownItem,
                          selectedCity === city && styles.selectedDropdownItem
                        ]}
                        onPress={() => {
                          setSelectedCity(city);
                          setShowCityDropdown(false);
                        }}
                      >
                        <Text style={[
                          styles.dropdownItemText,
                          selectedCity === city && styles.selectedDropdownItemText
                        ]}>
                          {city}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Price Range Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Price Range</Text>
              <View style={styles.filterOptions}>
                {priceRanges.map(range => (
                  <TouchableOpacity
                    key={range}
                    style={[
                      styles.filterOption,
                      selectedPriceRange === range && styles.selectedFilterOption
                    ]}
                    onPress={() => setSelectedPriceRange(
                      selectedPriceRange === range ? null : range
                    )}
                  >
                      <Text style={[
                        styles.filterOptionText,
                        selectedPriceRange === range && styles.selectedFilterOptionText
                      ]}>
                      {range}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Rating Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Rating</Text>
              <View style={styles.filterOptions}>
                {ratings.map(rating => (
                  <TouchableOpacity
                    key={rating}
                    style={[
                      styles.filterOption,
                      selectedRating === rating && styles.selectedFilterOption
                    ]}
                    onPress={() => setSelectedRating(
                      selectedRating === rating ? null : rating
                    )}
                  >
                      <Text style={[
                        styles.filterOptionText,
                        selectedRating === rating && styles.selectedFilterOptionText
                      ]}>
                        {rating} ★
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Verified Only Toggle */}
            <View style={styles.filterSection}>
                <TouchableOpacity
                  style={styles.verifiedToggle}
                  onPress={() => setVerifiedOnly(!verifiedOnly)}
                >
                  <View style={[
                    styles.checkbox,
                    verifiedOnly && styles.checkboxChecked
                  ]} />
                  <Text style={styles.verifiedText}>Verified Vendors Only</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

          <View style={styles.modalFooter}>
            <Button
              title="Reset Filters"
              onPress={resetFilters}
                variant="secondary"
              style={styles.resetButton}
            />
            <Button
              title="Apply Filters"
              onPress={() => setShowFilterModal(false)}
              style={styles.applyButton}
            />
          </View>
        </View>
      </View>
    </Modal>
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
    gap: 8,
    marginRight: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#001F3F',
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: '700' as any,
    color: '#FFFFFF',
  },
  searchModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  searchModalContent: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  searchModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  searchModalTitle: {
    fontSize: 22,
    fontWeight: '700' as any,
    color: Colors.light.text,
    flex: 1,
    marginLeft: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    marginBottom: 16,
  },
  searchModalInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.light.text,
  },
  searchApplyButton: {
    backgroundColor: Colors.light.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  searchApplyText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#FFFFFF',
  },
  categoriesContainer: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  categoriesContent: {
    gap: 8,
    paddingRight: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  selectedCategoryChip: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  categoryText: {
    fontSize: 12,
    color: Colors.light.text,
    fontWeight: "500" as any,
  },
  selectedCategoryText: {
    color: Colors.light.background,
    fontWeight: "600" as any,
  },
  vendorCount: {
    fontSize: 11,
    color: Colors.light.textLight,
    fontWeight: "500" as any,
    marginTop: 8,
  },
  vendorList: {
    padding: 16,
  },
  gridItem: {
    flex: 1,
    margin: 8,
  },
  listItem: {
    marginBottom: 16,
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
  },
  emptyStateText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
  },
  modalBody: {
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600",
    color: Colors.light.text,
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterOption: {
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 8,
    padding: 8,
    minWidth: 80,
    alignItems: "center",
  },
  selectedFilterOption: {
    backgroundColor: Colors.light.primary,
  },
  filterOptionText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
  },
  selectedFilterOptionText: {
    color: Colors.light.background,
  },
  verifiedToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  checkboxChecked: {
    backgroundColor: Colors.light.primary,
  },
  verifiedText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
  },
  modalFooter: {
    flexDirection: "row",
    gap: 8,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  resetButton: {
    flex: 1,
  },
  applyButton: {
    flex: 1,
  },
  vendorCountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  showAllButton: {
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  showAllText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '600' as any,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 8,
  },
  dropdownText: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500' as any,
  },
  dropdownIcon: {
    transform: [{ rotate: '0deg' }],
  },
  dropdownIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  dropdownList: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    marginTop: 4,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.light.border,
  },
  selectedDropdownItem: {
    backgroundColor: Colors.light.primary + '20',
  },
  dropdownItemText: {
    fontSize: 16,
    color: Colors.light.text,
  },
  selectedDropdownItemText: {
    color: Colors.light.primary,
    fontWeight: '600' as any,
  },
  cityDropdownContainer: {
    maxHeight: 180,
  },
});