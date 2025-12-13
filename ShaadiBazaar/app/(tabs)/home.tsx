import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Modal, TextInput, Platform, Animated } from "react-native";
import { useRouter, useNavigation } from "expo-router";
import { Calendar, MapPin, Heart, Plus, DollarSign, Store, Sparkles, TrendingUp, CheckCircle2, Bell, Search, ChevronRight } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import CountdownTimer from "@/components/CountdownTimer";
import Card from "@/components/Card";
import VendorCard from "@/components/VendorCard";
import Button from "@/components/Button";
import { Vendor } from "@/types/vendor";

type Priority = 'high' | 'medium' | 'low';

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const {
    weddingDetails,
    vendors,
    checklistItems,
    budgetItems,
    addChecklistItem,
    addBudgetExpense
  } = useWeddingStore();

  const featuredVendors = vendors.filter(vendor => vendor.featured).slice(0, 3);
  const pendingTasks = checklistItems.filter(item => !item.completed);
  const totalBudget = weddingDetails?.totalBudget || budgetItems.reduce((sum, item) => sum + item.estimated, 0);
  const totalSpent = budgetItems.reduce((sum, item) => sum + item.spent, 0);
  const budgetPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  // Extract wedding details with fallbacks
  const coupleName = weddingDetails?.coupleName || "Your Wedding";
  const weddingDate = weddingDetails?.weddingDate || new Date().toISOString();
  const weddingLocation = weddingDetails?.weddingLocation || "Location TBD";

  // Set header right buttons
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 16 }}>
          <TouchableOpacity 
            style={{ padding: 8, marginRight: 4 }}
            onPress={() => setSearchModalVisible(true)}
          >
            <Search size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={{ padding: 8 }}
            onPress={() => router.push('/notifications')}
          >
            <Bell size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, router]);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  // Animate on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const navigateToVendor = (vendor: Vendor) => {
    router.push({
      pathname: "/vendor/[id]",
      params: { id: vendor.id }
    });
  };

  // Add Task Modal State
  const [addTaskModalVisible, setAddTaskModalVisible] = useState(false);
  const [newTask, setNewTask] = useState<{
    title: string;
    description: string;
    category: string;
    dueDate: string;
    priority: Priority;
  }>({
    title: '',
    description: '',
    category: '',
    dueDate: '',
    priority: 'medium',
  });
  const [addingTask, setAddingTask] = useState(false);
  // Add Expense Modal State
  const [addExpenseModalVisible, setAddExpenseModalVisible] = useState(false);
  const [newExpense, setNewExpense] = useState({
    budgetItemId: budgetItems[0]?.id || '',
    name: '',
    amount: '',
    date: '',
    paid: false,
    vendor: '',
    notes: '',
  });
  const [addingExpense, setAddingExpense] = useState(false);

  // Search functionality
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    vendors: any[];
    tasks: any[];
    budgetItems: any[];
  }>({
    vendors: [],
    tasks: [],
    budgetItems: []
  });

  const handleAddTask = async () => {
    setAddingTask(true);
    const result = await addChecklistItem({
      ...newTask,
      completed: false,
    });
    setAddingTask(false);
    if (result.success) {
      setAddTaskModalVisible(false);
      setNewTask({ title: '', description: '', category: '', dueDate: '', priority: 'medium' });
    } else {
      alert(result.error || 'Failed to add task');
    }
  };

  const handleAddExpense = async () => {
    setAddingExpense(true);
    const result = await addBudgetExpense(newExpense.budgetItemId, {
      name: newExpense.name,
      amount: Number(newExpense.amount),
      date: newExpense.date,
      paid: newExpense.paid,
      vendor: newExpense.vendor,
      notes: newExpense.notes,
    });
    setAddingExpense(false);
    if (result.success) {
      setAddExpenseModalVisible(false);
      setNewExpense({ budgetItemId: budgetItems[0]?.id || '', name: '', amount: '', date: '', paid: false, vendor: '', notes: '' });
    } else {
      alert(result.error || 'Failed to add expense');
    }
  };

  // Search functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (query.trim() === '') {
      setSearchResults({ vendors: [], tasks: [], budgetItems: [] });
      return;
    }

    const lowercaseQuery = query.toLowerCase();

    // Search vendors
    const matchingVendors = vendors.filter(vendor =>
      vendor.name.toLowerCase().includes(lowercaseQuery) ||
      vendor.category.toLowerCase().includes(lowercaseQuery) ||
      (typeof vendor.location === 'string' ? vendor.location : `${vendor.location.city} ${vendor.location.state}`).toLowerCase().includes(lowercaseQuery)
    ).slice(0, 5);

    // Search tasks
    const matchingTasks = checklistItems.filter(task =>
      task.title.toLowerCase().includes(lowercaseQuery) ||
      task.description.toLowerCase().includes(lowercaseQuery) ||
      task.category.toLowerCase().includes(lowercaseQuery)
    ).slice(0, 5);

    // Search budget items
    const matchingBudgetItems = budgetItems.filter(item =>
      item.category.toLowerCase().includes(lowercaseQuery)
    ).slice(0, 5);

    setSearchResults({
      vendors: matchingVendors,
      tasks: matchingTasks,
      budgetItems: matchingBudgetItems
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Modern Header Banner with Gradient */}
      <Animated.View style={[styles.banner, { opacity: fadeAnim }]}>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1296&q=80" }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay}>
          <View style={styles.bannerBadge}>
            <Sparkles size={14} color="#FFD700" strokeWidth={1.5} />
            <Text style={styles.bannerBadgeText}>Your Big Day</Text>
          </View>
          <Text style={styles.coupleNames}>{coupleName}</Text>
          <View style={styles.weddingInfoContainer}>
            <View style={styles.weddingInfoChip}>
              <Calendar size={14} color="#FFFFFF" strokeWidth={1.5} />
              <Text style={styles.weddingInfoText}>
                {new Date(weddingDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })}
              </Text>
            </View>
            <View style={styles.weddingInfoChip}>
              <MapPin size={14} color="#FFFFFF" strokeWidth={1.5} />
              <Text style={styles.weddingInfoText}>{weddingLocation}</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Countdown Timer with Animation */}
      <Animated.View style={[styles.countdownContainer, { 
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      }]}>
        <CountdownTimer weddingDate={weddingDate} />
      </Animated.View>

      {/* Modern Stats Cards with Icons */}
      <Animated.View style={[styles.statsContainer, { 
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }]
      }]}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <CheckCircle2 size={20} color={Colors.light.primary} strokeWidth={1.5} />
          </View>
          <Text style={styles.statValue}>{pendingTasks.length}</Text>
          <Text style={styles.statLabel}>Tasks Left</Text>
          <View style={styles.statProgress}>
            <View style={[styles.statProgressBar, { width: `${Math.min(100, (pendingTasks.length / 20) * 100)}%` }]} />
          </View>
        </View>
        
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <TrendingUp size={20} color={Colors.light.primary} strokeWidth={1.5} />
          </View>
          <Text style={styles.statValue}>{budgetPercentage}%</Text>
          <Text style={styles.statLabel}>Budget Used</Text>
          <View style={styles.statProgress}>
            <View style={[styles.statProgressBar, { width: `${budgetPercentage}%` }]} />
          </View>
        </View>
      </Animated.View>

      {/* Budget Summary Card */}
      <TouchableOpacity 
        style={styles.budgetSummaryCard}
        onPress={() => router.push("/budget")}
        activeOpacity={0.7}
      >
        <View style={styles.budgetHeader}>
          <View style={styles.budgetHeaderLeft}>
            <View style={styles.budgetIconContainer}>
              <DollarSign size={24} color={Colors.light.primary} strokeWidth={1.5} />
            </View>
            <View>
              <Text style={styles.budgetTitle}>Budget Overview</Text>
              <Text style={styles.budgetSubtitle}>Tap to view details</Text>
            </View>
          </View>
        </View>
        <View style={styles.budgetStats}>
          <View style={styles.budgetStatItem}>
            <Text style={styles.budgetStatLabel}>Total Budget</Text>
            <Text style={styles.budgetStatValue}>₹{(totalBudget / 100000).toFixed(1)}L</Text>
          </View>
          <View style={styles.budgetStatDivider} />
          <View style={styles.budgetStatItem}>
            <Text style={styles.budgetStatLabel}>Spent</Text>
            <Text style={[styles.budgetStatValue, styles.spentValue]}>₹{(totalSpent / 100000).toFixed(1)}L</Text>
          </View>
          <View style={styles.budgetStatDivider} />
          <View style={styles.budgetStatItem}>
            <Text style={styles.budgetStatLabel}>Remaining</Text>
            <Text style={[styles.budgetStatValue, styles.remainingValue]}>₹{((totalBudget - totalSpent) / 100000).toFixed(1)}L</Text>
          </View>
        </View>
        <View style={styles.budgetProgressContainer}>
          <View style={styles.budgetProgressBar}>
            <View style={[styles.budgetProgressFill, { width: `${budgetPercentage}%` }]} />
          </View>
          <Text style={styles.budgetProgressText}>{budgetPercentage}% used</Text>
        </View>
      </TouchableOpacity>

      {/* Featured Vendors */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Vendors</Text>
          <TouchableOpacity onPress={() => router.push("/vendors")}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {featuredVendors.map(vendor => (
          <VendorCard
            key={vendor.id}
            vendor={vendor}
            onPress={navigateToVendor}
          />
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => setAddTaskModalVisible(true)}
          >
            <View style={styles.actionIconContainer}>
              <Plus size={20} color={Colors.light.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.actionCardText}>Add Task</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => setAddExpenseModalVisible(true)}
          >
            <View style={styles.actionIconContainer}>
              <Plus size={20} color={Colors.light.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.actionCardText}>Add Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => router.push("/budget")}
          >
            <View style={styles.actionIconContainer}>
              <DollarSign size={20} color={Colors.light.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.actionCardText}>Budget</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => router.push("/vendors")}
          >
            <View style={styles.actionIconContainer}>
              <Store size={20} color={Colors.light.primary} strokeWidth={1.5} />
            </View>
            <Text style={styles.actionCardText}>Vendors</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Inspiration */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Wedding Inspiration</Text>
          <TouchableOpacity 
            onPress={() => router.push('/inspiration')}
            style={styles.viewAllButton}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <ChevronRight size={16} color={Colors.light.primary} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>
        <Card variant="elevated" style={styles.inspirationCard}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1296&q=80" }}
            style={styles.inspirationImage}
            resizeMode="cover"
          />
          <View style={styles.inspirationContent}>
            <Text style={styles.inspirationTitle}>Traditional Elegance</Text>
            <Text style={styles.inspirationDescription}>
              Blend traditional elements with modern touches for a timeless wedding experience.
            </Text>
            <TouchableOpacity style={styles.inspirationButton}>
              <Heart size={16} color={Colors.light.primary} strokeWidth={1.5} />
              <Text style={styles.inspirationButtonText}>Save to Favorites</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </View>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />

      {/* Add Task Modal */}
      <Modal
        visible={addTaskModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddTaskModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Task</Text>
            <TextInput
              style={styles.input}
              placeholder="Title"
              value={newTask.title}
              onChangeText={text => setNewTask(t => ({ ...t, title: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Description"
              value={newTask.description}
              onChangeText={text => setNewTask(t => ({ ...t, description: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Category"
              value={newTask.category}
              onChangeText={text => setNewTask(t => ({ ...t, category: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Due Date (YYYY-MM-DD)"
              value={newTask.dueDate}
              onChangeText={text => setNewTask(t => ({ ...t, dueDate: text }))}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              {(['high', 'medium', 'low'] as Priority[]).map(p => (
                <TouchableOpacity
                  key={p}
                  style={{
                    flex: 1,
                    backgroundColor: newTask.priority === p ? Colors.light.primary : Colors.light.backgroundAlt,
                    borderColor: Colors.light.border,
                    borderWidth: 1,
                    borderRadius: 8,
                    marginHorizontal: 2,
                    padding: 10,
                    alignItems: 'center',
                  }}
                  onPress={() => setNewTask(t => ({ ...t, priority: p as Priority }))}
                >
                  <Text style={{ color: newTask.priority === p ? Colors.light.background : Colors.light.text }}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <Button title="Cancel" onPress={() => setAddTaskModalVisible(false)} variant="outline" style={{ flex: 1, marginRight: 8 }} />
              <Button title={addingTask ? "Adding..." : "Add Task"} onPress={handleAddTask} disabled={addingTask} style={{ flex: 1, marginLeft: 8 }} />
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
            <Text style={styles.modalTitle}>Add Expense</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={newExpense.name}
              onChangeText={text => setNewExpense(e => ({ ...e, name: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Amount"
              value={newExpense.amount}
              onChangeText={text => setNewExpense(e => ({ ...e, amount: text }))}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Date (YYYY-MM-DD)"
              value={newExpense.date}
              onChangeText={text => setNewExpense(e => ({ ...e, date: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Vendor"
              value={newExpense.vendor}
              onChangeText={text => setNewExpense(e => ({ ...e, vendor: text }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Notes"
              value={newExpense.notes}
              onChangeText={text => setNewExpense(e => ({ ...e, notes: text }))}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <Button title="Cancel" onPress={() => setAddExpenseModalVisible(false)} variant="outline" style={{ flex: 1, marginRight: 8 }} />
              <Button title={addingExpense ? "Adding..." : "Add Expense"} onPress={handleAddExpense} disabled={addingExpense} style={{ flex: 1, marginLeft: 8 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Search Modal */}
      <Modal
        visible={searchModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View style={styles.searchModalOverlay}>
          <View style={styles.searchModalContent}>
            <View style={styles.searchHeader}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search vendors, tasks, budget..."
                value={searchQuery}
                onChangeText={handleSearch}
                autoFocus
              />
              <TouchableOpacity 
                style={styles.searchCloseButton}
                onPress={() => {
                  setSearchModalVisible(false);
                  setSearchQuery('');
                  setSearchResults({ vendors: [], tasks: [], budgetItems: [] });
                }}
              >
                <Text style={styles.searchCloseText}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.searchResults} showsVerticalScrollIndicator={false}>
              {searchQuery.trim() === '' ? (
                <View style={styles.searchEmptyState}>
                  <Search size={48} color={Colors.light.textLight} />
                  <Text style={styles.searchEmptyTitle}>Search Everything</Text>
                  <Text style={styles.searchEmptySubtitle}>
                    Find vendors, tasks, budget items, and more
                  </Text>
                </View>
              ) : (
                <>
                  {/* Vendors Results */}
                  {searchResults.vendors.length > 0 && (
                    <View style={styles.searchSection}>
                      <Text style={styles.searchSectionTitle}>Vendors</Text>
                      {searchResults.vendors.map(vendor => (
                        <TouchableOpacity
                          key={vendor.id}
                          style={styles.searchResultItem}
                          onPress={() => {
                            setSearchModalVisible(false);
                            navigateToVendor(vendor);
                          }}
                        >
                          <View style={styles.searchResultIcon}>
                            <Store size={20} color={Colors.light.primary} />
                          </View>
                          <View style={styles.searchResultContent}>
                            <Text style={styles.searchResultTitle}>{vendor.name}</Text>
                            <Text style={styles.searchResultSubtitle}>
                              {vendor.category} • {vendor.location}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Tasks Results */}
                  {searchResults.tasks.length > 0 && (
                    <View style={styles.searchSection}>
                      <Text style={styles.searchSectionTitle}>Tasks</Text>
                      {searchResults.tasks.map(task => (
                        <TouchableOpacity
                          key={task.id}
                          style={styles.searchResultItem}
                          onPress={() => {
                            setSearchModalVisible(false);
                            router.push('/(tabs)/checklist');
                          }}
                        >
                          <View style={styles.searchResultIcon}>
                            <CheckCircle2 size={20} color={task.completed ? Colors.light.success : Colors.light.textLight} />
                          </View>
                          <View style={styles.searchResultContent}>
                            <Text style={styles.searchResultTitle}>{task.title}</Text>
                            <Text style={styles.searchResultSubtitle}>
                              {task.category} • {task.completed ? 'Completed' : 'Pending'}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Budget Items Results */}
                  {searchResults.budgetItems.length > 0 && (
                    <View style={styles.searchSection}>
                      <Text style={styles.searchSectionTitle}>Budget</Text>
                      {searchResults.budgetItems.map(item => (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.searchResultItem}
                          onPress={() => {
                            setSearchModalVisible(false);
                            router.push('/budget');
                          }}
                        >
                          <View style={styles.searchResultIcon}>
                            <DollarSign size={20} color={Colors.light.primary} />
                          </View>
                          <View style={styles.searchResultContent}>
                            <Text style={styles.searchResultTitle}>{item.category}</Text>
                            <Text style={styles.searchResultSubtitle}>
                              ₹{item.estimated.toLocaleString()} estimated • ₹{item.spent.toLocaleString()} spent
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* No Results */}
                  {searchResults.vendors.length === 0 && 
                   searchResults.tasks.length === 0 && 
                   searchResults.budgetItems.length === 0 && (
                    <View style={styles.searchNoResults}>
                      <Text style={styles.searchNoResultsTitle}>No results found</Text>
                      <Text style={styles.searchNoResultsSubtitle}>
                        Try searching for vendors, tasks, or budget categories
                      </Text>
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  banner: {
    height: 240,
    position: "relative",
    overflow: "hidden",
    backgroundColor: '#001F3F',
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    backgroundColor: '#001F3F',
  },

  bannerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  bannerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
    gap: 6,
  },
  bannerBadgeText: {
    color: "#FFFFFF",
    fontSize: Typography.fontSizes.xs,
    fontWeight: "600" as any,
    letterSpacing: 0.5,
  },
  coupleNames: {
    fontSize: 32,
    fontWeight: "800" as any,
    color: "#FFFFFF",
    marginBottom: 12,
    letterSpacing: -0.5,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  weddingInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  weddingInfoChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  weddingInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
  },
  weddingInfoText: {
    fontSize: Typography.fontSizes.xs,
    color: "#FFFFFF",
    fontWeight: "600" as any,
  },
  countdownContainer: {
    padding: 20,
    alignItems: "center",
    backgroundColor: Colors.light.background,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF5F0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800" as any,
    color: Colors.light.text,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    textAlign: "center",
    fontWeight: "500" as any,
    marginBottom: 8,
  },
  statProgress: {
    width: "100%",
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  statProgressBar: {
    height: "100%",
    backgroundColor: Colors.light.primary,
    borderRadius: 2,
  },
  sectionContainer: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700" as any,
    color: Colors.light.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.primary,
    fontWeight: "500" as any,
  },
  actionsContainer: {
    padding: 16,
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 90,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  actionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  actionCardText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: "600" as any,
    color: Colors.light.text,
    textAlign: "center",
  },
  inspirationCard: {
    padding: 0,
    overflow: "hidden",
  },
  inspirationImage: {
    width: "100%",
    height: 180,
  },
  inspirationContent: {
    padding: 16,
  },
  inspirationTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as any,
    color: Colors.light.text,
    marginBottom: 8,
  },
  inspirationDescription: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    marginBottom: 12,
  },
  inspirationButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  inspirationButtonText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.primary,
    fontWeight: "500" as any,
    marginLeft: 4,
  },
  bottomSpacing: {
    height: 40,
  },
  budgetSummaryCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  budgetHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  budgetIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF5F0",
    alignItems: "center",
    justifyContent: "center",
  },
  budgetTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "700" as any,
    color: Colors.light.text,
  },
  budgetSubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    marginTop: 2,
  },
  budgetStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  budgetStatItem: {
    flex: 1,
    alignItems: "center",
  },
  budgetStatLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    marginBottom: 4,
  },
  budgetStatValue: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "700" as any,
    color: Colors.light.text,
  },
  spentValue: {
    color: Colors.light.primary,
  },
  remainingValue: {
    color: Colors.light.success,
  },
  budgetStatDivider: {
    width: 1,
    backgroundColor: Colors.light.border,
  },
  budgetProgressContainer: {
    gap: 8,
  },
  budgetProgressBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },
  budgetProgressFill: {
    height: "100%",
    backgroundColor: Colors.light.primary,
    borderRadius: 4,
  },
  budgetProgressText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.light.textLight,
    textAlign: "center",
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
  searchModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  searchModalContent: {
    flex: 1,
    backgroundColor: Colors.light.background,
    marginTop: Platform.OS === 'ios' ? 50 : 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 25,
    marginRight: 12,
  },
  searchCloseButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  searchCloseText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.primary,
    fontWeight: '600' as any,
  },
  searchResults: {
    flex: 1,
    padding: 16,
  },
  searchEmptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  searchEmptyTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginTop: 16,
    marginBottom: 8,
  },
  searchEmptySubtitle: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: 'center',
  },
  searchSection: {
    marginBottom: 24,
  },
  searchSectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  searchResultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginBottom: 2,
  },
  searchResultSubtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  searchNoResults: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  searchNoResultsTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginBottom: 8,
  },
  searchNoResultsSubtitle: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: 'center',
  },
});