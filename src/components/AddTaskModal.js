// src/components/AddTaskModal.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';

const REPEAT_OPTIONS = [
  { key: 'none', label: 'No repeat', icon: '—' },
  { key: 'everyday', label: 'Everyday', icon: '🔄' },
  { key: 'weekly_set', label: 'Weekly (set day)', icon: '📅' },
  { key: 'weekly_list', label: 'Weekly list', icon: '📋' },
  { key: 'monthly_set', label: 'Monthly (set date)', icon: '🗓️' },
  { key: 'monthly_list', label: 'Monthly list', icon: '📆' },
  { key: 'yearly_set', label: 'Yearly (set day)', icon: '📌' },
  { key: 'yearly_month', label: 'Yearly (set month)', icon: '🗂️' },
  { key: 'yearly_list', label: 'Yearly list', icon: '📊' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AddTaskModal({ visible, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [repeat, setRepeat] = useState('none');
  const [selectedDay, setSelectedDay] = useState(null);
  const [priority, setPriority] = useState('normal');

  const needsDaySelection = ['weekly_set'].includes(repeat);

  const handleAdd = () => {
    if (!title.trim()) return;
    onAdd({
      id: Date.now().toString(),
      title: title.trim(),
      repeat,
      selectedDay: needsDaySelection ? selectedDay : null,
      priority,
      completed: false,
      starred: false,
    });
    setTitle('');
    setRepeat('none');
    setSelectedDay(null);
    setPriority('normal');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.sheet}>
          {/* Handle bar */}
          <View style={styles.handleBar} />

          <Text style={styles.sheetTitle}>New Task</Text>

          {/* Title Input */}
          <TextInput
            style={styles.input}
            placeholder="What do you need to do?"
            placeholderTextColor={COLORS.placeholder}
            value={title}
            onChangeText={setTitle}
            autoFocus
            returnKeyType="done"
          />

          {/* Priority */}
          <Text style={styles.sectionLabel}>Priority</Text>
          <View style={styles.priorityRow}>
            {['normal', 'medium', 'high'].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityChip,
                  priority === p && styles.priorityChipActive,
                  p === 'high' && priority === p && styles.priorityHigh,
                  p === 'medium' && priority === p && styles.priorityMedium,
                  p === 'normal' && priority === p && styles.priorityNormal,
                ]}
                onPress={() => setPriority(p)}
              >
                <Text
                  style={[
                    styles.priorityText,
                    priority === p && styles.priorityTextActive,
                  ]}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Repeat Options */}
          <Text style={styles.sectionLabel}>Repeat</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.repeatScroll}
            contentContainerStyle={styles.repeatScrollContent}
          >
            {REPEAT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.repeatChip,
                  repeat === opt.key && styles.repeatChipActive,
                ]}
                onPress={() => setRepeat(opt.key)}
              >
                <Text style={styles.repeatIcon}>{opt.icon}</Text>
                <Text
                  style={[
                    styles.repeatLabel,
                    repeat === opt.key && styles.repeatLabelActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Day Picker (when weekly_set selected) */}
          {needsDaySelection && (
            <>
              <Text style={styles.sectionLabel}>Pick a day</Text>
              <View style={styles.daysRow}>
                {DAYS.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayChip,
                      selectedDay === day && styles.dayChipActive,
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text
                      style={[
                        styles.dayLabel,
                        selectedDay === day && styles.dayLabelActive,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addButton, !title.trim() && styles.addButtonDisabled]}
              onPress={handleAdd}
              disabled={!title.trim()}
            >
              <Text style={styles.addButtonText}>Add Task</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 10, 78, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(36),
    paddingTop: verticalScale(12),
    maxHeight: '90%',
  },
  handleBar: {
    width: scale(36),
    height: verticalScale(4),
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: verticalScale(16),
  },
  sheetTitle: {
    color: COLORS.textPrimary,
    fontSize: moderateScale(18),
    fontWeight: '700',
    marginBottom: verticalScale(16),
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(13),
    fontSize: moderateScale(15),
    color: COLORS.textPrimary,
    marginBottom: verticalScale(16),
    borderWidth: 1.5,
    borderColor: COLORS.primaryBorder,
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(12),
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: verticalScale(8),
    textTransform: 'uppercase',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: scale(8),
    marginBottom: verticalScale(16),
  },
  priorityChip: {
    flex: 1,
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  priorityChipActive: {
    borderWidth: 2,
  },
  priorityNormal: {
    backgroundColor: COLORS.primarySurface,
    borderColor: COLORS.primary,
  },
  priorityMedium: {
    backgroundColor: COLORS.tomorrowLight,
    borderColor: COLORS.tomorrow,
  },
  priorityHigh: {
    backgroundColor: COLORS.overdueLight,
    borderColor: COLORS.overdue,
  },
  priorityText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(13),
    fontWeight: '500',
  },
  priorityTextActive: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  repeatScroll: {
    marginBottom: verticalScale(16),
  },
  repeatScrollContent: {
    gap: scale(8),
    paddingRight: scale(8),
  },
  repeatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: scale(5),
  },
  repeatChipActive: {
    backgroundColor: COLORS.primarySurface,
    borderColor: COLORS.primary,
  },
  repeatIcon: {
    fontSize: moderateScale(14),
  },
  repeatLabel: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(12),
    fontWeight: '500',
    whiteSpace: 'nowrap',
  },
  repeatLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  daysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginBottom: verticalScale(16),
  },
  dayChip: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  dayChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayLabel: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
  dayLabelActive: {
    color: COLORS.textInverse,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: scale(10),
    marginTop: verticalScale(8),
  },
  cancelButton: {
    flex: 1,
    paddingVertical: verticalScale(13),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  addButton: {
    flex: 2,
    paddingVertical: verticalScale(13),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonText: {
    color: COLORS.textInverse,
    fontSize: moderateScale(15),
    fontWeight: '700',
  },
});
