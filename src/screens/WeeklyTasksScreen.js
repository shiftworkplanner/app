// src/screens/WeeklyTasksScreen.js
import React, { useState } from 'react';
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
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const INITIAL_WEEKLY = [
  {
    id: 'w1',
    title: 'Go to the gym',
    priority: 'normal',
    repeat: 'weekly_list',
    starred: false,
    list: 'Gym Sessions',
    listColor: '#10B981',
    assignedDay: null,
    status: 'pending', // pending | done | skipped
  },
  {
    id: 'w2',
    title: 'Meal prep',
    priority: 'normal',
    repeat: 'weekly_list',
    starred: false,
    list: 'Personal',
    listColor: '#F59E0B',
    assignedDay: 'Sun',
    status: 'pending',
  },
  {
    id: 'w3',
    title: 'Review weekly budget',
    priority: 'medium',
    repeat: 'weekly_list',
    starred: true,
    list: 'Personal',
    listColor: '#F59E0B',
    assignedDay: null,
    status: 'done',
  },
  {
    id: 'w4',
    title: 'Check rosters for next week',
    priority: 'high',
    repeat: 'weekly_list',
    starred: true,
    list: 'Work Shifts',
    listColor: '#A855F7',
    assignedDay: 'Fri',
    status: 'pending',
  },
];

export default function WeeklyTasksScreen() {
  const [tasks, setTasks] = useState(INITIAL_WEEKLY);
  const [modalVisible, setModalVisible] = useState(false);
  const [assignModalTask, setAssignModalTask] = useState(null);

  const pending = tasks.filter((t) => t.status === 'pending');
  const done = tasks.filter((t) => t.status === 'done');
  const skipped = tasks.filter((t) => t.status === 'skipped');

  const markDone = (id) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'done' } : t))
    );
  const markSkipped = (id) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'skipped' } : t))
    );
  const assignDay = (id, day) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, assignedDay: day } : t))
    );

  const handleAdd = (newTask) => {
    setTasks((prev) => [
      { ...newTask, status: 'pending', assignedDay: null },
      ...prev,
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Weekly Tasks"
        subtitle="Flexible — not tied to a set day"
        rightAction={{ icon: '📅', onPress: () => {} }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* How this works hint */}
        <View style={styles.hint}>
          <Text style={styles.hintIcon}>💡</Text>
          <Text style={styles.hintText}>
            These tasks repeat each week but aren't tied to a specific day. Tick
            them off, skip a week, or assign them to a day — next week they reset.
          </Text>
        </View>

        {/* Pending */}
        <Text style={styles.groupLabel}>
          TO DO THIS WEEK · {pending.length}
        </Text>
        {pending.map((task) => (
          <View key={task.id} style={styles.taskBlock}>
            <TaskItem task={task} showWeeklyBadge showDayBadge />
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: COLORS.doneLight }]}
                onPress={() => markDone(task.id)}
              >
                <Text style={[styles.actionBtnText, { color: COLORS.done }]}>
                  ✓ Done
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: COLORS.overdueLight }]}
                onPress={() => markSkipped(task.id)}
              >
                <Text style={[styles.actionBtnText, { color: COLORS.overdue }]}>
                  ✕ Skip
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: COLORS.primarySurface }]}
                onPress={() => setAssignModalTask(task)}
              >
                <Text style={[styles.actionBtnText, { color: COLORS.primary }]}>
                  📅 {task.assignedDay ? `Moved to ${task.assignedDay}` : 'Assign day'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Done */}
        {done.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: COLORS.done }]}>
              DONE THIS WEEK · {done.length}
            </Text>
            {done.map((task) => (
              <TaskItem key={task.id} task={{ ...task, completed: true }} />
            ))}
          </>
        )}

        {/* Skipped */}
        {skipped.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { color: COLORS.textTertiary }]}>
              SKIPPED · {skipped.length}
            </Text>
            {skipped.map((task) => (
              <TaskItem key={task.id} task={{ ...task, completed: true }} />
            ))}
          </>
        )}

        <View style={{ height: verticalScale(100) }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

      <AddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAdd}
      />

      {/* Assign Day Modal */}
      <Modal
        visible={!!assignModalTask}
        animationType="fade"
        transparent
        onRequestClose={() => setAssignModalTask(null)}
      >
        <View style={styles.assignOverlay}>
          <View style={styles.assignSheet}>
            <Text style={styles.assignTitle}>Assign to a day this week</Text>
            <Text style={styles.assignSubtitle}>
              "{assignModalTask?.title}" will move to that day this week only.
              Next week it returns to your weekly list.
            </Text>
            <View style={styles.daysGrid}>
              {DAYS.map((day) => (
                <TouchableOpacity
                  key={day}
                  style={[
                    styles.dayChip,
                    assignModalTask?.assignedDay === day && styles.dayChipActive,
                  ]}
                  onPress={() => {
                    assignDay(assignModalTask.id, day);
                    setAssignModalTask(null);
                  }}
                >
                  <Text
                    style={[
                      styles.dayText,
                      assignModalTask?.assignedDay === day && styles.dayTextActive,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.cancelAssign}
              onPress={() => setAssignModalTask(null)}
            >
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
  hintText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },
  groupLabel: {
    color: COLORS.primary,
    fontSize: moderateScale(11),
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: verticalScale(10),
    marginTop: verticalScale(4),
  },
  taskBlock: { marginBottom: verticalScale(4) },
  actionRow: {
    flexDirection: 'row',
    gap: scale(6),
    marginTop: verticalScale(-4),
    marginBottom: verticalScale(12),
  },
  actionBtn: {
    flex: 1,
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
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
  fabIcon: {
    color: COLORS.textInverse,
    fontSize: moderateScale(28),
    fontWeight: '300',
    lineHeight: moderateScale(32),
  },
  assignOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26,10,78,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  assignSheet: {
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(20),
    padding: scale(20),
    width: '100%',
  },
  assignTitle: {
    color: COLORS.textPrimary,
    fontSize: moderateScale(16),
    fontWeight: '700',
    marginBottom: verticalScale(6),
  },
  assignSubtitle: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(18),
    marginBottom: verticalScale(16),
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginBottom: verticalScale(16),
  },
  dayChip: {
    width: scale(52),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  dayChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  dayTextActive: { color: COLORS.textInverse, fontWeight: '700' },
  cancelAssign: {
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  cancelAssignText: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
});
