// src/screens/YearlyTasksScreen.js
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import dayjs from 'dayjs';
import { Calendar } from 'react-native-calendars';
import { getAuth } from '@react-native-firebase/auth';
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';
import useTasks from '../hooks/useTasks';
import useLists from '../hooks/useLists';
import {
  bucketTasksForPeriodScreen,
  getCurrentYearRange,
  getYearlyMonthRange,
} from '../utils/recurrence';
import { setPeriodStatus, assignPeriodDate } from '../services/tasksService';

const REPEAT_TYPES = ['yearly_list', 'yearly_month'];

function withDisplay(task, listsById) {
  const list = task.listId ? listsById[task.listId] : null;
  return {
    ...task,
    list: list?.name || null,
    listColor: list?.color || COLORS.textTertiary,
    assignedDayLabel: task.assignedDate ? dayjs(task.assignedDate).format('D MMM') : null,
  };
}

export default function YearlyTasksScreen() {
  const { tasks } = useTasks();
  const { listsById } = useLists();
  const [modalVisible, setModalVisible] = useState(false);
  const [assignModalTask, setAssignModalTask] = useState(null);

  const uid = getAuth().currentUser?.uid;
  const now = useMemo(() => new Date(), []);
  const { pending, done, skipped } = useMemo(
    () => bucketTasksForPeriodScreen(tasks, now, REPEAT_TYPES),
    [tasks, now],
  );

  const assignRange = useMemo(() => {
    if (!assignModalTask) return null;
    return assignModalTask.repeatType === 'yearly_month'
      ? getYearlyMonthRange(assignModalTask, now)
      : getCurrentYearRange(now);
  }, [assignModalTask, now]);
  const isSingleMonth = assignModalTask?.repeatType === 'yearly_month';

  const markDone = (task) => setPeriodStatus(uid, task.id, { periodKey: task.periodKey, status: 'done' });
  const markSkipped = (task) => setPeriodStatus(uid, task.id, { periodKey: task.periodKey, status: 'skipped' });
  const assignDate = (task, dateStr) => {
    assignPeriodDate(uid, task.id, { periodKey: task.periodKey, dateStr });
    setAssignModalTask(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Yearly Tasks"
        subtitle="Flexible — not tied to a set date"
        rightAction={{ icon: '📊', onPress: () => {} }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hint}>
          <Text style={styles.hintIcon}>💡</Text>
          <Text style={styles.hintText}>
            These tasks repeat once a year but aren't tied to a specific date. Tick
            them off, skip a year, or pin them to a date — next year they reset.
          </Text>
        </View>

        <Text style={styles.groupLabel}>TO DO THIS YEAR · {pending.length}</Text>
        {pending.map((task) => {
          const displayTask = withDisplay(task, listsById);
          return (
            <View key={task.id} style={styles.taskBlock}>
              <TaskItem task={displayTask} showWeeklyBadge showDayBadge />
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: COLORS.doneLight }]}
                  onPress={() => markDone(task)}
                >
                  <Text style={[styles.actionBtnText, { color: COLORS.done }]}>✓ Done</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: COLORS.overdueLight }]}
                  onPress={() => markSkipped(task)}
                >
                  <Text style={[styles.actionBtnText, { color: COLORS.overdue }]}>✕ Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: COLORS.primarySurface }]}
                  onPress={() => setAssignModalTask(task)}
                >
                  <Text style={[styles.actionBtnText, { color: COLORS.primary }]}>
                    📅 {displayTask.assignedDayLabel ? `Moved to ${displayTask.assignedDayLabel}` : 'Pick a date'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {done.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: COLORS.done }]}>DONE THIS YEAR · {done.length}</Text>
            {done.map((task) => (
              <TaskItem key={task.id} task={{ ...withDisplay(task, listsById), completed: true }} />
            ))}
          </>
        )}

        {skipped.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: COLORS.textTertiary }]}>SKIPPED · {skipped.length}</Text>
            {skipped.map((task) => (
              <TaskItem key={task.id} task={{ ...withDisplay(task, listsById), completed: true }} />
            ))}
          </>
        )}

        <View style={{ height: verticalScale(100) }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

      <AddTaskModal visible={modalVisible} onClose={() => setModalVisible(false)} />

      <Modal
        visible={!!assignModalTask}
        animationType="fade"
        transparent
        onRequestClose={() => setAssignModalTask(null)}
      >
        <View style={styles.assignOverlay}>
          <View style={styles.assignSheet}>
            <Text style={styles.assignTitle}>Pin to a date this year</Text>
            <Text style={styles.assignSubtitle}>
              "{assignModalTask?.title}" will move to that date this year only.
              Next year it returns to your yearly list.
            </Text>
            {assignRange && (
              <Calendar
                current={assignRange.minDate}
                minDate={assignRange.minDate}
                maxDate={assignRange.maxDate}
                disableMonthChange={isSingleMonth}
                hideArrows={isSingleMonth}
                onDayPress={(day) => assignDate(assignModalTask, day.dateString)}
                markedDates={
                  assignModalTask?.assignedDate
                    ? { [assignModalTask.assignedDate]: { selected: true, selectedColor: COLORS.primary } }
                    : {}
                }
                theme={{
                  todayTextColor: COLORS.primary,
                  arrowColor: COLORS.primary,
                  selectedDayBackgroundColor: COLORS.primary,
                }}
              />
            )}
            <TouchableOpacity style={styles.cancelAssign} onPress={() => setAssignModalTask(null)}>
              <Text style={styles.cancelAssignText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: scale(16), paddingTop: verticalScale(16) },
  hint: {
    flexDirection: 'row',
    backgroundColor: COLORS.primarySurface,
    borderRadius: moderateScale(12),
    padding: scale(12),
    marginBottom: verticalScale(16),
    gap: scale(8),
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  hintIcon: { fontSize: moderateScale(16) },
  hintText: { flex: 1, color: COLORS.textSecondary, fontSize: moderateScale(12), lineHeight: moderateScale(18) },
  groupLabel: {
    color: COLORS.primary,
    fontSize: moderateScale(11),
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: verticalScale(10),
    marginTop: verticalScale(4),
  },
  taskBlock: { marginBottom: verticalScale(4) },
  actionRow: { flexDirection: 'row', gap: scale(6), marginTop: verticalScale(-4), marginBottom: verticalScale(12) },
  actionBtn: { flex: 1, paddingVertical: verticalScale(7), borderRadius: moderateScale(8), alignItems: 'center' },
  actionBtnText: { fontSize: moderateScale(11), fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: verticalScale(28),
    right: scale(20),
    width: moderateScale(58),
    height: moderateScale(58),
    borderRadius: moderateScale(29),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  fabIcon: { color: COLORS.textInverse, fontSize: moderateScale(28), fontWeight: '300', lineHeight: moderateScale(32) },
  assignOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26,10,78,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  assignSheet: { backgroundColor: COLORS.surface, borderRadius: moderateScale(20), padding: scale(20), width: '100%' },
  assignTitle: { color: COLORS.textPrimary, fontSize: moderateScale(16), fontWeight: '700', marginBottom: verticalScale(6) },
  assignSubtitle: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(18),
    marginBottom: verticalScale(12),
  },
  cancelAssign: { alignItems: 'center', paddingVertical: verticalScale(10) },
  cancelAssignText: { color: COLORS.textSecondary, fontSize: moderateScale(14), fontWeight: '600' },
});
