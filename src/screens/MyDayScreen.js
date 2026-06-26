// src/screens/MyDayScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import SectionHeader from '../components/SectionHeader';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';

const INITIAL_TASKS = {
  overdue: [
    {
      id: '1',
      title: 'Book dentist appointment',
      time: '2 days ago',
      priority: 'high',
      repeat: false,
      starred: true,
      list: 'Personal',
      listColor: '#F59E0B',
    },
    {
      id: '2',
      title: 'Pay gym membership',
      time: 'Yesterday',
      priority: 'medium',
      repeat: 'monthly_set',
      starred: false,
      list: 'Gym Sessions',
      listColor: '#10B981',
    },
  ],
  today: [
    {
      id: '3',
      title: 'Swedish lesson – Duolingo practice',
      time: '6:00 PM',
      priority: 'normal',
      repeat: 'weekly_set',
      starred: true,
      list: 'Swedish Lessons',
      listColor: '#3B82F6',
    },
    {
      id: '4',
      title: 'Check this week work shifts',
      time: '9:00 AM',
      priority: 'high',
      repeat: false,
      starred: false,
      list: 'Work Shifts',
      listColor: '#A855F7',
    },
    {
      id: '5',
      title: 'Pick up groceries',
      time: '5:30 PM',
      priority: 'medium',
      repeat: false,
      starred: false,
      list: 'Personal',
      listColor: '#F59E0B',
    },
  ],
  weekly: [
    {
      id: '6',
      title: 'Go to the gym',
      time: null,
      priority: 'normal',
      repeat: 'weekly_list',
      starred: false,
      list: 'Gym Sessions',
      listColor: '#10B981',
      assignedDay: null,
    },
    {
      id: '7',
      title: 'Meal prep for the week',
      time: null,
      priority: 'normal',
      repeat: 'weekly_list',
      starred: false,
      list: 'Personal',
      listColor: '#F59E0B',
      assignedDay: 'Sun',
    },
  ],
  tomorrow: [
    {
      id: '8',
      title: 'Night shift – Ward B',
      time: '10:00 PM',
      priority: 'high',
      repeat: false,
      starred: true,
      list: 'Work Shifts',
      listColor: '#A855F7',
    },
    {
      id: '9',
      title: 'Call Mum',
      time: '7:00 PM',
      priority: 'normal',
      repeat: false,
      starred: false,
      list: 'Personal',
      listColor: '#F59E0B',
    },
  ],
  completed: [
    {
      id: '10',
      title: 'Morning run',
      time: '7:00 AM',
      priority: 'normal',
      repeat: false,
      starred: false,
      list: 'Gym Sessions',
      listColor: '#10B981',
      completed: true,
    },
  ],
};

export default function MyDayScreen() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [modalVisible, setModalVisible] = useState(false);
  const [sections, setSections] = useState({
    overdue: true,
    today: true,
    weekly: true,
    tomorrow: true,
    completed: false,
  });

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddTask = (newTask) => {
    setTasks((prev) => ({
      ...prev,
      today: [newTask, ...prev.today],
    }));
  };

  const handleWeeklyAction = (taskId, action) => {
    // action: 'done' | 'skip' | 'assign'
    console.log('Weekly action:', taskId, action);
  };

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
              {tasks.overdue.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.overdue }]}>Overdue</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.primarySurface }]}>
            <Text style={[styles.summaryCount, { color: COLORS.primary }]}>
              {tasks.today.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.primary }]}>Today</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.weeklyBadgeLight }]}>
            <Text style={[styles.summaryCount, { color: COLORS.weeklyBadge }]}>
              {tasks.weekly.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.weeklyBadge }]}>Weekly</Text>
          </View>
          <View style={[styles.summaryChip, { backgroundColor: COLORS.tomorrowLight }]}>
            <Text style={[styles.summaryCount, { color: COLORS.tomorrow }]}>
              {tasks.tomorrow.length}
            </Text>
            <Text style={[styles.summaryLabel, { color: COLORS.tomorrow }]}>Tomorrow</Text>
          </View>
        </View>

        {/* ── OVERDUE ── */}
        <SectionHeader
          title="Overdue"
          count={tasks.overdue.length}
          color={COLORS.overdue}
          bgColor={COLORS.overdueLight}
          expanded={sections.overdue}
          onToggle={() => toggleSection('overdue')}
        />
        {sections.overdue &&
          tasks.overdue.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}

        {/* ── TODAY ── */}
        <SectionHeader
          title="Today"
          count={tasks.today.length}
          color={COLORS.primary}
          bgColor={COLORS.primarySurface}
          expanded={sections.today}
          onToggle={() => toggleSection('today')}
        />
        {sections.today &&
          tasks.today.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}

        {/* ── THIS WEEK'S FLEXIBLE TASKS ── */}
        <SectionHeader
          title="Weekly Tasks"
          count={tasks.weekly.length}
          color={COLORS.weeklyBadge}
          bgColor={COLORS.weeklyBadgeLight}
          expanded={sections.weekly}
          onToggle={() => toggleSection('weekly')}
        />
        {sections.weekly &&
          tasks.weekly.map((task) => (
            <View key={task.id}>
              <TaskItem task={task} showWeeklyBadge showDayBadge />
              {/* Weekly-specific action row */}
              <View style={styles.weeklyActions}>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.doneLight }]}
                  onPress={() => handleWeeklyAction(task.id, 'done')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.done }]}>✓ Done</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.overdueLight }]}
                  onPress={() => handleWeeklyAction(task.id, 'skip')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.overdue }]}>✕ Skip week</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.weeklyBtn, { backgroundColor: COLORS.primarySurface }]}
                  onPress={() => handleWeeklyAction(task.id, 'assign')}
                >
                  <Text style={[styles.weeklyBtnText, { color: COLORS.primary }]}>📅 Assign day</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

        {/* ── TOMORROW ── */}
        <SectionHeader
          title="Tomorrow"
          count={tasks.tomorrow.length}
          color={COLORS.tomorrow}
          bgColor={COLORS.tomorrowLight}
          expanded={sections.tomorrow}
          onToggle={() => toggleSection('tomorrow')}
        />
        {sections.tomorrow &&
          tasks.tomorrow.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}

        {/* ── COMPLETED ── */}
        <SectionHeader
          title="Completed Today"
          count={tasks.completed.length}
          color={COLORS.done}
          bgColor={COLORS.doneLight}
          expanded={sections.completed}
          onToggle={() => toggleSection('completed')}
        />
        {sections.completed &&
          tasks.completed.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}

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
        onAdd={handleAddTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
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
