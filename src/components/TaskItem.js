// src/components/TaskItem.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';

export default function TaskItem({
  task,
  onToggle,
  onPress,
  showWeeklyBadge = false,
  showDayBadge = false,
}) {
  const [checked, setChecked] = useState(task.completed || false);

  const handleToggle = () => {
    setChecked((prev) => !prev);
    if (onToggle) onToggle(task.id, !checked);
  };

  const priorityColor = task.priority === 'high'
    ? COLORS.overdue
    : task.priority === 'medium'
    ? COLORS.tomorrow
    : COLORS.primaryLight;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Priority stripe */}
      <View style={[styles.priorityStripe, { backgroundColor: priorityColor }]} />

      {/* Checkbox */}
      <TouchableOpacity
        onPress={handleToggle}
        style={styles.checkboxContainer}
        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      >
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <Text
          style={[styles.taskTitle, checked && styles.taskTitleDone]}
          numberOfLines={1}
        >
          {task.title}
        </Text>
        <View style={styles.metaRow}>
          {task.time ? (
            <Text style={styles.metaText}>🕐 {task.time}</Text>
          ) : null}
          {task.list ? (
            <View style={[styles.listChip, { backgroundColor: task.listColor + '22' }]}>
              <View style={[styles.listChipDot, { backgroundColor: task.listColor }]} />
              <Text style={[styles.listChipText, { color: task.listColor }]}>
                {task.list}
              </Text>
            </View>
          ) : null}
          {showWeeklyBadge && (
            <View style={styles.weeklyBadge}>
              <Text style={styles.weeklyBadgeText}>Weekly</Text>
            </View>
          )}
          {showDayBadge && task.assignedDay ? (
            <View style={styles.dayBadge}>
              <Text style={styles.dayBadgeText}>{task.assignedDay}</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Repeat icon */}
      {task.repeat && (
        <Text style={styles.repeatIcon}>🔁</Text>
      )}

      {/* Star */}
      <TouchableOpacity style={styles.starButton} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
        <Text style={styles.star}>{task.starred ? '⭐' : '☆'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(8),
    paddingVertical: verticalScale(12),
    paddingRight: scale(12),
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  priorityStripe: {
    width: scale(4),
    alignSelf: 'stretch',
    marginRight: scale(10),
  },
  checkboxContainer: {
    paddingLeft: scale(4),
    paddingRight: scale(8),
  },
  checkbox: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.textInverse,
    fontSize: moderateScale(12),
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  taskTitle: {
    color: COLORS.textPrimary,
    fontSize: moderateScale(14),
    fontWeight: '500',
    marginBottom: verticalScale(4),
  },
  taskTitleDone: {
    color: COLORS.textTertiary,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: scale(6),
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(11),
  },
  listChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(6),
    gap: scale(4),
  },
  listChipDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
  },
  listChipText: {
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  weeklyBadge: {
    backgroundColor: COLORS.weeklyBadgeLight,
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(6),
  },
  weeklyBadgeText: {
    color: COLORS.weeklyBadge,
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  dayBadge: {
    backgroundColor: COLORS.primarySurface,
    paddingHorizontal: scale(7),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(6),
  },
  dayBadgeText: {
    color: COLORS.primary,
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  repeatIcon: {
    fontSize: moderateScale(13),
    marginRight: scale(6),
    opacity: 0.5,
  },
  starButton: {
    padding: scale(2),
  },
  star: {
    fontSize: moderateScale(16),
  },
});
