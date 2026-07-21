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
  Alert,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { getAuth } from '@react-native-firebase/auth';
import { COLORS } from '../theme/colors';
import { createTask } from '../services/tasksService';
import useLists from '../hooks/useLists';
import { WEEKDAYS, MONTHS } from '../utils/recurrence';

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

// Which extra fields each repeat type needs captured up front.
const FIELD_REQUIREMENTS = {
  weekly_set: ['weekday'],
  monthly_set: ['dayOfMonth'],
  yearly_set: ['month', 'dayOfMonth'],
  yearly_month: ['month'],
};

export default function AddTaskModal({ visible, onClose, onAdd }) {
  const { lists } = useLists();
  const [title, setTitle] = useState('');
  const [repeat, setRepeat] = useState('none');
  const [listId, setListId] = useState(null);
  const [weekday, setWeekday] = useState(null); // 0=Mon..6=Sun
  const [dayOfMonth, setDayOfMonth] = useState(null); // 1-31
  const [month, setMonth] = useState(null); // 0-11
  const [priority, setPriority] = useState('normal');
  const [submitting, setSubmitting] = useState(false);

  const requiredFields = FIELD_REQUIREMENTS[repeat] || [];
  const needsWeekday = requiredFields.includes('weekday');
  const needsDayOfMonth = requiredFields.includes('dayOfMonth');
  const needsMonth = requiredFields.includes('month');

  const missingRequiredField =
    (needsWeekday && weekday === null) ||
    (needsDayOfMonth && dayOfMonth === null) ||
    (needsMonth && month === null);

  const resetForm = () => {
    setTitle('');
    setRepeat('none');
    setListId(null);
    setWeekday(null);
    setDayOfMonth(null);
    setMonth(null);
    setPriority('normal');
  };

  const handleAdd = async () => {
    if (!title.trim() || missingRequiredField || submitting) return;

    const uid = getAuth().currentUser?.uid;
    if (!uid) return;

    setSubmitting(true);
    try {
      await createTask(uid, {
        title: title.trim(),
        priority,
        listId,
        repeatType: repeat,
        repeatWeekday: needsWeekday ? weekday : null,
        repeatDayOfMonth: needsDayOfMonth ? dayOfMonth : null,
        repeatMonth: needsMonth ? month : null,
        repeatDay: needsDayOfMonth && repeat === 'yearly_set' ? dayOfMonth : null,
      });
      resetForm();
      onAdd?.();
      onClose();
    } catch (err) {
      Alert.alert('Could not add task', err.message || 'Please try again.');
    } finally {
      setSubmitting(false);
    }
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

          <ScrollView showsVerticalScrollIndicator={false}>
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

            {/* List picker */}
            <Text style={styles.sectionLabel}>List</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.repeatScroll}
              contentContainerStyle={styles.repeatScrollContent}
            >
              <TouchableOpacity
                style={[styles.repeatChip, listId === null && styles.repeatChipActive]}
                onPress={() => setListId(null)}
              >
                <Text style={[styles.repeatLabel, listId === null && styles.repeatLabelActive]}>
                  No list
                </Text>
              </TouchableOpacity>
              {lists.map((list) => (
                <TouchableOpacity
                  key={list.id}
                  style={[styles.repeatChip, listId === list.id && styles.repeatChipActive]}
                  onPress={() => setListId(list.id)}
                >
                  <Text style={styles.repeatIcon}>{list.icon}</Text>
                  <Text
                    style={[
                      styles.repeatLabel,
                      { color: list.color },
                      listId === list.id && styles.repeatLabelActive,
                    ]}
                  >
                    {list.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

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
                  onPress={() => {
                    setRepeat(opt.key);
                    setWeekday(null);
                    setDayOfMonth(null);
                    setMonth(null);
                  }}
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

            {/* Weekday picker */}
            {needsWeekday && (
              <>
                <Text style={styles.sectionLabel}>Pick a day</Text>
                <View style={styles.daysRow}>
                  {WEEKDAYS.map((day, index) => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayChip, weekday === index && styles.dayChipActive]}
                      onPress={() => setWeekday(index)}
                    >
                      <Text style={[styles.dayLabel, weekday === index && styles.dayLabelActive]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Month picker */}
            {needsMonth && (
              <>
                <Text style={styles.sectionLabel}>Pick a month</Text>
                <View style={styles.monthGrid}>
                  {MONTHS.map((m, index) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.monthChip, month === index && styles.dayChipActive]}
                      onPress={() => setMonth(index)}
                    >
                      <Text style={[styles.dayLabel, month === index && styles.dayLabelActive]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Day-of-month picker */}
            {needsDayOfMonth && (
              <>
                <Text style={styles.sectionLabel}>Pick a date</Text>
                <View style={styles.monthGrid}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.numChip, dayOfMonth === d && styles.dayChipActive]}
                      onPress={() => setDayOfMonth(d)}
                    >
                      <Text style={[styles.dayLabel, dayOfMonth === d && styles.dayLabelActive]}>
                        {d}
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
                onPress={() => {
                  resetForm();
                  onClose();
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.addButton,
                  (!title.trim() || missingRequiredField || submitting) && styles.addButtonDisabled,
                ]}
                onPress={handleAdd}
                disabled={!title.trim() || missingRequiredField || submitting}
              >
                <Text style={styles.addButtonText}>{submitting ? 'Adding…' : 'Add Task'}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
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
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginBottom: verticalScale(16),
  },
  monthChip: {
    width: scale(56),
    height: scale(38),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  numChip: {
    width: scale(34),
    height: scale(34),
    borderRadius: moderateScale(8),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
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
