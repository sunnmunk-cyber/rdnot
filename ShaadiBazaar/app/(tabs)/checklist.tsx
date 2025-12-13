import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  Animated,
  ScrollView
} from "react-native";
import { Plus, Filter, Calendar, Sparkles, X } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { useWeddingStore } from "@/stores/wedding-store";
import ChecklistItem from "@/components/ChecklistItem";
import Button from "@/components/Button";
import { ChecklistItem as ChecklistItemType } from "@/types/checklist";

const filterOptions = ["All", "Pending", "Completed"];
const sortOptions = ["Due Date", "Priority", "Category"];

export default function ChecklistScreen() {
  const navigation = useNavigation();
  const { checklistItems, updateChecklistItem, addChecklistItem, deleteChecklistItem } = useWeddingStore();

  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("Due Date");
  const [filteredItems, setFilteredItems] = useState<ChecklistItemType[]>(checklistItems);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: '',
    dueDate: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
  });
  const [adding, setAdding] = useState(false);

  // Temporary filter states for modal
  const [tempFilter, setTempFilter] = useState(filter);
  const [tempSort, setTempSort] = useState(sort);
  const [tempCategory, setTempCategory] = useState<string | null>(selectedCategory);

  // Helper function to count active filters
  const getActiveFilterCount = () => {
    let count = 0;
    if (filter !== "All") count++;
    if (selectedCategory) count++;
    if (sort !== "Due Date") count++;
    return count;
  };

  // Set custom header with filter and add task buttons
  useLayoutEffect(() => {
    const activeCount = getActiveFilterCount();
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtonsContainer}>
          <TouchableOpacity
            style={styles.headerAddButton}
            onPress={() => setAddModalVisible(true)}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerFilterButton}
            onPress={() => {
              setTempFilter(filter);
              setTempSort(sort);
              setTempCategory(selectedCategory);
              setFilterModalVisible(true);
            }}
          >
            <Filter size={20} color="#FFFFFF" />
            {activeCount > 0 && (
              <View style={styles.headerFilterBadge}>
                <Text style={styles.headerFilterBadgeText}>{activeCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, filter, sort, selectedCategory]);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Animate on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    let results = [...checklistItems];

    // Apply filter
    if (filter === "Pending") {
      results = results.filter(item => !item.completed);
    } else if (filter === "Completed") {
      results = results.filter(item => item.completed);
    }

    // Apply category filter
    if (selectedCategory) {
      results = results.filter(item => item.category === selectedCategory);
    }

    // Apply sort
    if (sort === "Due Date") {
      results.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    } else if (sort === "Priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      results.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (sort === "Category") {
      results.sort((a, b) => a.category.localeCompare(b.category));
    }

    setFilteredItems(results);
  }, [checklistItems, filter, sort, selectedCategory]);

  const applyFilters = () => {
    setFilter(tempFilter);
    setSort(tempSort);
    setSelectedCategory(tempCategory);
    setFilterModalVisible(false);
  };

  const resetFilters = () => {
    setTempFilter("All");
    setTempSort("Due Date");
    setTempCategory(null);
  };

  const handleToggleItem = (id: string, completed: boolean) => {
    updateChecklistItem(id, completed);
  };

  const handleAddTask = async () => {
    setAdding(true);
    const result = await addChecklistItem({
      ...newTask,
      priority: newTask.priority as "high" | "medium" | "low",
      completed: false,
    });
    setAdding(false);
    if (result.success) {
      setAddModalVisible(false);
      setNewTask({ title: '', description: '', category: '', dueDate: '', priority: 'medium' });
    } else {
      // Optionally show error
      alert(result.error || 'Failed to add task');
    }
  };

  // Get unique categories
  const categories = Array.from(new Set(checklistItems.map(item => item.category)));

  const renderProgressBar = () => {
    const completedCount = checklistItems.filter(item => item.completed).length;
    const totalCount = checklistItems.length;
    const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    const pendingCount = totalCount - completedCount;
    const highPriorityCount = checklistItems.filter(i => i.priority === 'high' && !i.completed).length;
    const dueThisWeekCount = checklistItems.filter(i => {
      const dueDate = new Date(i.dueDate);
      const today = new Date();
      const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= 7 && diffDays >= 0 && !i.completed;
    }).length;

    return (
      <Animated.View style={[styles.heroSection, { opacity: fadeAnim }]}>
        {/* Progress Header */}
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Overall Progress</Text>
          <Text style={styles.progressPercentageLarge}>{Math.round(progressPercentage)}%</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              { width: `${progressPercentage}%` }
            ]}
          />
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.statDot} />
            <Text style={styles.statText}>{completedCount} completed</Text>
          </View>
          <View style={styles.statItem}>
            <View style={[styles.statDot, styles.statDotPending]} />
            <Text style={styles.statText}>{pendingCount} remaining</Text>
          </View>
        </View>

        {/* Quick Stats Pills */}
        <View style={styles.quickStatsPills}>
          {highPriorityCount > 0 && (
            <View style={styles.statPill}>
              <View style={styles.statPillDot} />
              <Text style={styles.statPillText}>High Priority ({highPriorityCount})</Text>
            </View>
          )}
          {dueThisWeekCount > 0 && (
            <View style={[styles.statPill, styles.statPillWarning]}>
              <View style={[styles.statPillDot, styles.statPillDotWarning]} />
              <Text style={[styles.statPillText, styles.statPillTextWarning]}>Due This Week ({dueThisWeekCount})</Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {renderProgressBar()}

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChecklistItem
            item={item}
            onToggle={handleToggleItem}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks found</Text>
            <Text style={styles.emptySubtext}>
              {filter === "All"
                ? "Add your first task to get started"
                : `No ${filter.toLowerCase()} tasks`}
            </Text>
          </View>
        }
      />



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
              <View style={styles.modalHeaderLeft}>
                <Filter size={24} color={Colors.light.primary} />
                <Text style={styles.modalTitle}>Filter & Sort</Text>
              </View>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <X size={24} color={Colors.light.textLight} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Status Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Status</Text>
                <View style={styles.filterOptionsGrid}>
                  {filterOptions.map(option => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.filterOptionButton,
                        tempFilter === option && styles.activeFilterOptionButton
                      ]}
                      onPress={() => setTempFilter(option)}
                    >
                      <Text style={[
                        styles.filterOptionText,
                        tempFilter === option && styles.activeFilterOptionText
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Sort Options */}
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Sort By</Text>
                <View style={styles.filterOptionsGrid}>
                  {sortOptions.map(option => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.filterOptionButton,
                        tempSort === option && styles.activeFilterOptionButton
                      ]}
                      onPress={() => setTempSort(option)}
                    >
                      <Text style={[
                        styles.filterOptionText,
                        tempSort === option && styles.activeFilterOptionText
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Category Filter */}
              {categories.length > 0 && (
                <View style={styles.filterSection}>
                  <Text style={styles.filterSectionTitle}>Category</Text>
                  <View style={styles.filterOptionsGrid}>
                    <TouchableOpacity
                      style={[
                        styles.filterOptionButton,
                        !tempCategory && styles.activeFilterOptionButton
                      ]}
                      onPress={() => setTempCategory(null)}
                    >
                      <Text style={[
                        styles.filterOptionText,
                        !tempCategory && styles.activeFilterOptionText
                      ]}>
                        All
                      </Text>
                    </TouchableOpacity>
                    {categories.map(category => (
                      <TouchableOpacity
                        key={category}
                        style={[
                          styles.filterOptionButton,
                          tempCategory === category && styles.activeFilterOptionButton
                        ]}
                        onPress={() => setTempCategory(category)}
                      >
                        <Text style={[
                          styles.filterOptionText,
                          tempCategory === category && styles.activeFilterOptionText
                        ]}>
                          {category}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <Button 
                title="Reset" 
                onPress={resetFilters} 
                variant="outline" 
                style={{ flex: 1, marginRight: 8 }} 
              />
              <Button 
                title="Apply Filters" 
                onPress={applyFilters} 
                style={{ flex: 1, marginLeft: 8 }} 
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Task Modal */}
      <Modal
        visible={addModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Sparkles size={24} color={Colors.light.primary} />
              <Text style={styles.modalTitle}>Add New Task</Text>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Task Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Book wedding venue"
                  value={newTask.title}
                  onChangeText={text => setNewTask(t => ({ ...t, title: text }))}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Add details about this task..."
                  value={newTask.description}
                  onChangeText={text => setNewTask(t => ({ ...t, description: text }))}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Venue, Catering, Decor"
                  value={newTask.category}
                  onChangeText={text => setNewTask(t => ({ ...t, category: text }))}
                  placeholderTextColor={Colors.light.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Due Date *</Text>
                <View style={styles.dateInputContainer}>
                  <Calendar size={16} color={Colors.light.textLight} />
                  <TextInput
                    style={styles.dateInput}
                    placeholder="YYYY-MM-DD"
                    value={newTask.dueDate}
                    onChangeText={text => setNewTask(t => ({ ...t, dueDate: text }))}
                    placeholderTextColor={Colors.light.textLight}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Priority *</Text>
                <View style={styles.priorityContainer}>
                  {(['high', 'medium', 'low'] as const).map(p => (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.priorityButton,
                        newTask.priority === p && styles.activePriorityButton,
                        p === 'high' && newTask.priority === p && styles.highPriority,
                        p === 'medium' && newTask.priority === p && styles.mediumPriority,
                        p === 'low' && newTask.priority === p && styles.lowPriority,
                      ]}
                      onPress={() => setNewTask(t => ({ ...t, priority: p }))}
                    >
                      <Text style={[
                        styles.priorityText,
                        newTask.priority === p && styles.activePriorityText
                      ]}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button 
                title="Cancel" 
                onPress={() => {
                  setAddModalVisible(false);
                  setNewTask({ title: '', description: '', category: '', dueDate: '', priority: 'medium' });
                }} 
                variant="outline" 
                style={{ flex: 1, marginRight: 8 }} 
              />
              <Button 
                title={adding ? "Adding..." : "Add Task"} 
                onPress={handleAddTask} 
                disabled={adding || !newTask.title || !newTask.category || !newTask.dueDate} 
                style={{ flex: 1, marginLeft: 8 }} 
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
  headerButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 16,
  },
  headerAddButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerFilterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerFilterBadge: {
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
  headerFilterBadgeText: {
    fontSize: 10,
    fontWeight: '700' as any,
    color: '#FFFFFF',
  },
  heroSection: {
    backgroundColor: '#2C5F7C',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: "600" as any,
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.2,
  },
  progressPercentageLarge: {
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
    marginBottom: 6,
  },
  progressBar: {
    height: "100%",
    backgroundColor: '#4ADE80',
    borderRadius: 2.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 8,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#4ADE80',
  },
  statDotPending: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  statText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: "500" as any,
  },
  quickStatsPills: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  statPillWarning: {
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
  },
  statPillDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#EF4444',
  },
  statPillDotWarning: {
    backgroundColor: '#FBB024',
  },
  statPillText: {
    fontSize: 10,
    fontWeight: "600" as any,
    color: '#FCA5A5',
  },
  statPillTextWarning: {
    color: '#FDE68A',
  },

  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "700" as any,
    color: Colors.light.text,
    marginBottom: 12,
  },
  filterOptionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterOptionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 2,
    borderColor: Colors.light.border,
  },
  activeFilterOptionButton: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  filterOptionText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    fontWeight: "500" as any,
  },
  activeFilterOptionText: {
    color: "#FFFFFF",
    fontWeight: "600" as any,
  },

  listContent: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    marginTop: 40,
  },
  emptyText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "500" as any,
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: "center",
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
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as any,
    color: Colors.light.text,
    letterSpacing: -0.3,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600' as any,
    color: Colors.light.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    padding: Platform.OS === 'ios' ? 14 : 12,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    backgroundColor: Colors.light.backgroundAlt,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Colors.light.backgroundAlt,
    gap: 8,
  },
  dateInput: {
    flex: 1,
    padding: Platform.OS === 'ios' ? 14 : 12,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 2,
    borderColor: Colors.light.border,
    alignItems: 'center',
  },
  activePriorityButton: {
    borderColor: Colors.light.primary,
  },
  highPriority: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  mediumPriority: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  lowPriority: {
    backgroundColor: '#DBEAFE',
    borderColor: '#3B82F6',
  },
  priorityText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    fontWeight: '500' as any,
  },
  activePriorityText: {
    fontWeight: '600' as any,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
});