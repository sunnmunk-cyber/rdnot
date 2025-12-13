import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
  Modal,
  TextInput,
  Platform,
  Alert
} from "react-native";
import { Plus, TrendingUp, Filter, Wallet, ChevronLeft, ChevronDown } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import BudgetItem from "@/components/BudgetItem";
import { BudgetItem as BudgetItemType } from "@/types/budget";

const currencies = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
];

export default function BudgetScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const { budgetItems, weddingDetails, initialize, addBudgetExpense } = useWeddingStore();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [addExpenseModalVisible, setAddExpenseModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState<'category' | 'amount' | 'spent'>('category');
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [newExpense, setNewExpense] = useState({
    name: '',
    amount: '',
    currency: 'INR',
    date: '',
    vendor: '',
    notes: '',
    budgetItemId: '',
    paid: false,
  });
  const [adding, setAdding] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Initialize store to ensure latest data is loaded
  useEffect(() => {
    initialize();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [initialize]);

  // Set custom header with add and filter buttons
  useLayoutEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 8 }}>
          <ChevronLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setAddExpenseModalVisible(true)}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <Filter size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  const totalEstimated = weddingDetails?.totalBudget || budgetItems.reduce((sum, item) => sum + item.estimated, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + item.spent, 0);
  const remainingBudget = totalEstimated - totalSpent;
  const budgetPercentage = totalEstimated > 0 ? Math.round((totalSpent / totalEstimated) * 100) : 0;

  const getBudgetStatusColor = () => {
    if (budgetPercentage > 100) return Colors.light.error;
    if (budgetPercentage > 90) return Colors.light.warning;
    return Colors.light.success;
  };

  const handleItemPress = (item: BudgetItemType) => {
    setSelectedCategory(item.id);
  };

  const handleAddExpense = async () => {
    if (!newExpense.name || !newExpense.amount || !newExpense.budgetItemId) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    setAdding(true);
    try {
      const result = await addBudgetExpense(newExpense.budgetItemId, {
        name: newExpense.name,
        amount: parseFloat(newExpense.amount),
        date: newExpense.date || new Date().toISOString().split('T')[0],
        vendor: newExpense.vendor,
        notes: newExpense.notes,
        paid: newExpense.paid,
      });

      if (result.success) {
        setAddExpenseModalVisible(false);
        setNewExpense({
          name: '',
          amount: '',
          currency: 'INR',
          date: '',
          vendor: '',
          notes: '',
          budgetItemId: '',
          paid: false,
        });
        Alert.alert('Success', 'Expense added successfully!');
      } else {
        Alert.alert('Error', result.error || 'Failed to add expense');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setAdding(false);
    }
  };

  // Get filtered and sorted budget items
  const getFilteredItems = () => {
    let items = [...budgetItems];

    // Apply category filter
    if (filterCategory) {
      items = items.filter(item => item.category === filterCategory);
    }

    // Apply sorting
    switch (sortBy) {
      case 'amount':
        items.sort((a, b) => b.estimated - a.estimated);
        break;
      case 'spent':
        items.sort((a, b) => b.spent - a.spent);
        break;
      case 'category':
      default:
        items.sort((a, b) => a.category.localeCompare(b.category));
        break;
    }

    return items;
  };

  const filteredItems = getFilteredItems();
  const categories = Array.from(new Set(budgetItems.map(item => item.category)));

  return (
    <View style={styles.container}>
      {/* Compact Hero Section */}
      <Animated.View style={[styles.heroSection, { opacity: fadeAnim }]}>
        {/* Budget Header */}
        <View style={styles.budgetHeader}>
          <Text style={styles.budgetTitle}>Total Budget</Text>
          <Text style={styles.budgetAmount}>₹{totalEstimated.toLocaleString()}</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: `${Math.min(100, budgetPercentage)}%`,
                backgroundColor: getBudgetStatusColor()
              }
            ]}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.statIconSmall}>
              <TrendingUp size={12} color="#EF4444" />
            </View>
            <View>
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={styles.statValue}>₹{totalSpent.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIconSmall, styles.remainingIcon]}>
              <Wallet size={12} color="#10B981" />
            </View>
            <View>
              <Text style={styles.statLabel}>Remaining</Text>
              <Text style={styles.statValue}>₹{remainingBudget.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.percentageBadge}>
            <Text style={styles.percentageText}>{budgetPercentage}%</Text>
          </View>
        </View>
      </Animated.View>

      {/* Budget Categories */}
      <View style={styles.categoriesContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Budget Categories {filterCategory && `• ${filterCategory}`}
          </Text>
          <Text style={styles.itemCount}>
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredItems.map(item => (
            <BudgetItem
              key={item.id}
              item={item}
              onPress={handleItemPress}
            />
          ))}

          {filteredItems.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No budget items found</Text>
              <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
            </View>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Filter size={24} color={Colors.light.primary} />
              <Text style={styles.modalTitle}>Filter & Sort</Text>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              <View style={styles.filterOptions}>
                {[
                  { value: 'category', label: 'Category' },
                  { value: 'amount', label: 'Budget Amount' },
                  { value: 'spent', label: 'Amount Spent' }
                ].map(option => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.filterOption,
                      sortBy === option.value && styles.activeFilterOption
                    ]}
                    onPress={() => setSortBy(option.value as any)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      sortBy === option.value && styles.activeFilterOptionText
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Category</Text>
              <View style={styles.filterOptions}>
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    !filterCategory && styles.activeFilterOption
                  ]}
                  onPress={() => setFilterCategory(null)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    !filterCategory && styles.activeFilterOptionText
                  ]}>
                    All
                  </Text>
                </TouchableOpacity>
                {categories.map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.filterOption,
                      filterCategory === category && styles.activeFilterOption
                    ]}
                    onPress={() => setFilterCategory(category)}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filterCategory === category && styles.activeFilterOptionText
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonOutline]}
                onPress={() => {
                  setSortBy('category');
                  setFilterCategory(null);
                }}
              >
                <Text style={styles.modalButtonTextOutline}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Expense Modal */}
      <Modal
        visible={addExpenseModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddExpenseModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Plus size={24} color={Colors.light.primary} />
              <Text style={styles.modalTitle}>Add Expense</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category *</Text>
                <View style={styles.categorySelector}>
                  {budgetItems.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.categoryOption,
                        newExpense.budgetItemId === item.id && styles.selectedCategoryOption
                      ]}
                      onPress={() => setNewExpense(e => ({ ...e, budgetItemId: item.id }))}
                    >
                      <Text style={[
                        styles.categoryOptionText,
                        newExpense.budgetItemId === item.id && styles.selectedCategoryOptionText
                      ]}>
                        {item.category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Expense Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Venue deposit, Catering advance"
                  value={newExpense.name}
                  onChangeText={text => setNewExpense(e => ({ ...e, name: text }))}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Amount *</Text>
                <View style={styles.amountContainer}>
                  <TouchableOpacity
                    style={styles.currencyDropdown}
                    onPress={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                  >
                    <Text style={styles.currencyText}>
                      {currencies.find(c => c.code === newExpense.currency)?.symbol || '₹'}
                    </Text>
                    <ChevronDown 
                      size={16} 
                      color={Colors.light.textLight}
                      style={[
                        styles.currencyDropdownIcon,
                        showCurrencyDropdown && styles.currencyDropdownIconRotated
                      ]}
                    />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0"
                    value={newExpense.amount}
                    onChangeText={text => setNewExpense(e => ({ ...e, amount: text }))}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.light.textLight}
                  />
                </View>
                {showCurrencyDropdown && (
                  <View style={styles.currencyDropdownList}>
                    {currencies.map(currency => (
                      <TouchableOpacity
                        key={currency.code}
                        style={[
                          styles.currencyDropdownItem,
                          newExpense.currency === currency.code && styles.selectedCurrencyItem
                        ]}
                        onPress={() => {
                          setNewExpense(e => ({ ...e, currency: currency.code }));
                          setShowCurrencyDropdown(false);
                        }}
                      >
                        <Text style={styles.currencySymbol}>{currency.symbol}</Text>
                        <Text style={[
                          styles.currencyName,
                          newExpense.currency === currency.code && styles.selectedCurrencyText
                        ]}>
                          {currency.name} ({currency.code})
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD (optional)"
                  value={newExpense.date}
                  onChangeText={text => setNewExpense(e => ({ ...e, date: text }))}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Vendor</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Vendor name (optional)"
                  value={newExpense.vendor}
                  onChangeText={text => setNewExpense(e => ({ ...e, vendor: text }))}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Additional notes (optional)"
                  value={newExpense.notes}
                  onChangeText={text => setNewExpense(e => ({ ...e, notes: text }))}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <TouchableOpacity
                style={styles.paidToggle}
                onPress={() => setNewExpense(e => ({ ...e, paid: !e.paid }))}
              >
                <View style={[styles.checkbox, newExpense.paid && styles.checkedBox]}>
                  {newExpense.paid && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.paidToggleText}>Mark as paid</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonOutline]}
                onPress={() => {
                  setAddExpenseModalVisible(false);
                  setNewExpense({
                    name: '',
                    amount: '',
                    currency: 'INR',
                    date: '',
                    vendor: '',
                    notes: '',
                    budgetItemId: '',
                    paid: false,
                  });
                }}
              >
                <Text style={styles.modalButtonTextOutline}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleAddExpense}
                disabled={adding || !newExpense.name || !newExpense.amount || !newExpense.budgetItemId}
              >
                <Text style={styles.modalButtonText}>
                  {adding ? 'Adding...' : 'Add Expense'}
                </Text>
              </TouchableOpacity>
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
  },
  heroSection: {
    backgroundColor: '#2C5F7C',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  budgetTitle: {
    fontSize: 13,
    fontWeight: "600" as any,
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.2,
  },
  budgetAmount: {
    fontSize: 20,
    fontWeight: "700" as any,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  progressBarContainer: {
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2.5,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    borderRadius: 2.5,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statIconSmall: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: "center",
    justifyContent: "center",
  },
  remainingIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  statLabel: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: "500" as any,
  },
  statValue: {
    fontSize: 11,
    fontWeight: "700" as any,
    color: '#FFFFFF',
  },
  percentageBadge: {
    marginLeft: "auto",
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: "700" as any,
    color: '#FFFFFF',
  },
  categoriesContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700" as any,
    color: Colors.light.text,
    letterSpacing: -0.2,
  },
  addCategoryText: {
    fontSize: 12,
    color: Colors.light.primary,
    fontWeight: "600" as any,
  },
  bottomSpacing: {
    height: 20,
  },
  itemCount: {
    fontSize: 12,
    color: Colors.light.textLight,
    fontWeight: "500" as any,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600" as any,
    color: Colors.light.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.light.textLight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as any,
    color: Colors.light.text,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: Colors.light.text,
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  activeFilterOption: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterOptionText: {
    fontSize: 14,
    color: Colors.light.text,
    fontWeight: "500" as any,
  },
  activeFilterOptionText: {
    color: "#FFFFFF",
    fontWeight: "600" as any,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonOutline: {
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  modalButtonPrimary: {
    backgroundColor: Colors.light.primary,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#FFFFFF',
  },
  modalButtonTextOutline: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: Colors.light.text,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    padding: Platform.OS === 'ios' ? 14 : 12,
    fontSize: 16,
    color: Colors.light.text,
    backgroundColor: Colors.light.backgroundAlt,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  selectedCategoryOption: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  categoryOptionText: {
    fontSize: 14,
    color: Colors.light.text,
    fontWeight: "500" as any,
  },
  selectedCategoryOptionText: {
    color: "#FFFFFF",
    fontWeight: "600" as any,
  },
  paidToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.light.border,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkedBox: {
    backgroundColor: '#FFFFFF',
    borderColor: Colors.light.primary,
  },
  checkmark: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  paidToggleText: {
    fontSize: 14,
    color: Colors.light.text,
    fontWeight: '500' as any,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    backgroundColor: Colors.light.backgroundAlt,
    overflow: 'hidden',
  },
  currencyDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: Colors.light.border + '40',
    borderRightWidth: 1,
    borderRightColor: Colors.light.border,
    minWidth: 70,
    justifyContent: 'center',
    gap: 4,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  currencyText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: Colors.light.text,
  },
  currencyDropdownIcon: {
    transform: [{ rotate: '0deg' }],
  },
  currencyDropdownIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  amountInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: Colors.light.text,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  currencyDropdownList: {
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  currencyDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.light.border,
    gap: 12,
  },
  selectedCurrencyItem: {
    backgroundColor: Colors.light.primary + '20',
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '700' as any,
    color: Colors.light.text,
    minWidth: 24,
    textAlign: 'center',
  },
  currencyName: {
    fontSize: 14,
    color: Colors.light.text,
    flex: 1,
  },
  selectedCurrencyText: {
    color: Colors.light.primary,
    fontWeight: '600' as any,
  },
});