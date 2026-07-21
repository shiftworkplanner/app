// src/screens/MyDayScreen.js
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import SectionHeader from '../components/SectionHeader';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';
import useTasks from '../hooks/useTasks';
import useLists from '../hooks/useLists';
import { bucketTasksForMyDay } from '../utils/recurrence';
import {
  toggleOneOffCompletion,
  toggleFixedOccurrence,
  setPeriodStatus,
} from '../services/tasksService';

const FIXED_TYPES = ['everyday', 'weekly_set', 'monthly_set', 'yearly_set'];

function withList(task, listsById) {
  const list = task.listId ? listsById[task.listId] : null;
  return { ...task, list: list?.name || null, listColor: list?.color || COLORS.textTertiary };
}

export default function MyDayScreen() {
  const navigation = useNavigation();
  const { tasks, loading } = useTasks();
  const { listsById } = useLists();
  const [modalVisible, setModalVisible] = useState(false);
  const [sections, setSections] = useState({
    overdue: true,
    today: true,
    weekly: true,
    tomorrow: true,
    completed: false,
  });

  const uid = getAuth().currentUser?.uid;
  const now = useMemo(() => new Date(), []);
  const buckets = useMemo(() => bucketTasksForMyDay(tasks, now), [tasks, now]);

  const today = now;
  const dateStr = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggle = (task, nextChecked) => {
    if (!uid) return;
    if (task.repeatType === 'none') {
      toggleOneOffCompletion(uid, task.id, nextChecked);
    } else if (FIXED_TYPES.includes(task.repeatType)) {
      toggleFixedOccurrence(uid, task.id, { dateStr: task.mostRecentDate, completed: nextChecked });
    } else {
      setPeriodStatus(uid, task.id, { periodKey: task.periodKey, status: nextChecked ? 'done' : 'pending' });
    }
  };

  const handleWeeklyAction = (task, action) => {
    if (!uid) return;
    if (action === 'done') setPeriodStatus(uid, task.id, { periodKey: task.periodKey, status: 'done' });
    else if (action === 'skip') setPeriodStatus(uid, task.id, { periodKey: task.periodKey, status: 'skipped' });
    else if (action === 'assign') navigation.navigate('WeeklyTasks');
  };

  const renderTask = (task) => (
    <TaskItem key={task.id} task={withList(task, listsById)} onToggle={(_, next) => handleToggle(task, next)} />
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <CustomHeader title="My Day" subtitle={dateStr} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="My Day"
        subtitle={dateStr}
        rightAction={{ icon: '🔔', onPress: () => {} }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary chips */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.overdueLight }]}>
            <Text style={[styles.summaryCount, { color: COLORS.overdue }]}>
              {buckets.overdue.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.overdue }]}>Overdue</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.primarySurface }]}>
            <Text style={[styles.summaryCount, { color: COLORS.primary }]}>
              {buckets.today.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.primary }]}>Today</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.weeklyBadgeLight }]}>
            <Text style={[styles.summaryCount, { color: COLORS.weeklyBadge }]}>
              {buckets.weekly.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.weeklyBadge }]}>Weekly</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.tomorrowLight }]}>
            <Text style={[styles.summaryCount, { color: COLORS.tomorrow }]}>
              {buckets.tomorrow.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.tomorrow }]}>Tomorrow</Text>
          </View>
        </View>

        {/* ── OVERDUE ── */}
        <SectionHeader
          title="Overdue"
          count={buckets.overdue.length}
          color={COLORS.overdue}
          bgColor={COLORS.overdueLight}
          expanded={sections.overdue}
          onToggle={() => toggleSection('overdue')}
        />
        {sections.overdue && buckets.overdue.map(renderTask)}

        {/* ── TODAY ── */}
        <SectionHeader
          title="Today"
          count={buckets.today.length}
          color={COLORS.primary}
          bgColor={COLORS.primarySurface}
          expanded={sections.today}
          onToggle={() => toggleSection('today')}
        />
        {sections.today && buckets.today.map(renderTask)}

        {/* ── THIS WEEK'S FLEXIBLE TASKS ── */}
        <SectionHeader
          title="Weekly Tasks"
          count={buckets.weekly.length}
          color={COLORS.weeklyBadge}
          bgColor={COLORS.weeklyBadgeLight}
          expanded={sections.weekly}
          onToggle={() => toggleSection('weekly')}
        />
        {sections.weekly &&
          buckets.weekly.map((task) => (
            <View key={task.id}>
              <TaskItem task={withList(task, listsById)} showWeeklyBadge />
              <View style={styles.weeklyActions}>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.doneLight }]}
                  onPress={() => handleWeeklyAction(task, 'done')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.done }]}>✓ Done</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.overdueLight }]}
                  onPress={() => handleWeeklyAction(task, 'skip')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.overdue }]}>✕ Skip week</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.primarySurface }]}
                  onPress={() => handleWeeklyAction(task, 'assign')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.primary }]}>📅 Assign day</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

        {/* ── TOMORROW ── */}
        <SectionHeader
          title="Tomorrow"
          count={buckets.tomorrow.length}
          color={COLORS.tomorrow}
          bgColor={COLORS.tomorrowLight}
          expanded={sections.tomorrow}
          onToggle={() => toggleSection('tomorrow')}
        />
        {sections.tomorrow && buckets.tomorrow.map(renderTask)}

        {/* ── COMPLETED ── */}
        <SectionHeader
          title="Completed Today"
          count={buckets.completed.length}
          color={COLORS.done}
          bgColor={COLORS.doneLight}
          expanded={sections.completed}
          onToggle={() => toggleSection('completed')}
        />
        {sections.completed && buckets.completed.map(renderTask)}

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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
  },
  summaryRow: {
    flexDirection: 'row',
    gap: scale(8),
    marginBottom: verticalScale(18),
  },
  summaryChip: {
    flex: 1,
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(12),
    alignItems: 'center',
  },
  summaryCount: {
    fontSize: moderateScale(20),
    fontWeight: '800',
    lineHeight: moderateScale(24),
  },
  summaryLabel: {
    fontSize: moderateScale(10),
    fontWeight: '600',
    marginTop: verticalScale(2),
  },
  weeklyActions: {
    flexDirection: 'row',
    gap: scale(6),
    marginTop: verticalScale(-4),
    marginBottom: verticalScale(8),
    paddingLeft: scale(4),
  },
  weeklyBtn: {
    flex: 1,
    paddingVertical: verticalScale(7),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
  weeklyBtnText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
  },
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
});
