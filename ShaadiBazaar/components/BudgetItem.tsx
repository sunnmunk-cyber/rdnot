import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { BudgetItem as BudgetItemType } from "@/types/budget";

interface BudgetItemProps {
  item: BudgetItemType;
  onPress: (item: BudgetItemType) => void;
}

export default function BudgetItem({ item, onPress }: BudgetItemProps) {
  const getProgressColor = () => {
    const ratio = item.spent / item.estimated;
    if (ratio > 1) return Colors.light.error; // Over budget
    if (ratio > 0.8) return Colors.light.warning; // Close to budget
    return Colors.light.success; // Under budget
  };

  const progressWidth = Math.min(100, (item.spent / item.estimated) * 100);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{item.category}</Text>
        <View style={styles.amountContainer}>
          <Text style={styles.spent}>₹{item.spent.toLocaleString()}</Text>
          <Text style={styles.estimated}> / ₹{item.estimated.toLocaleString()}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBar,
            { width: `${progressWidth}%`, backgroundColor: getProgressColor() }
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.itemCount}>{item.items.length} items</Text>
        <Text
          style={[
            styles.status,
            { color: getProgressColor() }
          ]}
        >
          {item.spent > item.estimated
            ? "Over budget"
            : `${Math.round((item.spent / item.estimated) * 100)}% used`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as any,
    color: Colors.light.text,
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  spent: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "700" as any,
    color: Colors.light.text,
  },
  estimated: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
  },
  progressContainer: {
    height: 6,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    borderRadius: 3,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemCount: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  status: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: "500" as any,
  },
});