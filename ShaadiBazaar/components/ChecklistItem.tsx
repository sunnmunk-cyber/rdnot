import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { CheckCircle2, Circle } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { ChecklistItem as ChecklistItemType } from "@/types/checklist";

interface ChecklistItemProps {
  item: ChecklistItemType;
  onToggle: (id: string, completed: boolean) => void;
}

export default function ChecklistItem({ item, onToggle }: ChecklistItemProps) {
  const [completed, setCompleted] = useState(item.completed);

  const handleToggle = () => {
    const newStatus = !completed;
    setCompleted(newStatus);
    onToggle(item.id, newStatus);
  };

  const getDueStatusColor = () => {
    const today = new Date();
    const dueDate = new Date(item.dueDate);

    // If completed, show success color
    if (completed) return Colors.light.success;

    // If overdue, show error color
    if (dueDate < today) return Colors.light.error;

    // If due within 7 days, show warning color
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);
    if (dueDate <= sevenDaysFromNow) return Colors.light.warning;

    // Otherwise, show normal color
    return Colors.light.textLight;
  };

  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        completed && styles.completedContainer
      ]}
      onPress={handleToggle}
      activeOpacity={0.7}
    >
      <View style={styles.checkboxContainer}>
        {completed ? (
          <CheckCircle2
            size={24}
            color={Colors.light.success}
            fill={Colors.light.success}
            strokeWidth={1.5}
          />
        ) : (
          <Circle
            size={24}
            color={Colors.light.textLight}
            strokeWidth={1.5}
          />
        )}
      </View>
      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            completed && styles.completedText
          ]}
        >
          {item.title}
        </Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
      <View style={styles.dateContainer}>
        <Text
          style={[
            styles.date,
            { color: getDueStatusColor() }
          ]}
        >
          {formatDueDate(item.dueDate)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  completedContainer: {
    backgroundColor: Colors.light.backgroundAlt,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "500" as any,
    color: Colors.light.text,
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: "line-through",
    color: Colors.light.textLight,
  },
  category: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  dateContainer: {
    marginLeft: 8,
  },
  date: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: "500" as any,
  },
});
