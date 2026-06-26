// src/screens/AllTasksScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';

const ALL_TASKS = [
  { id: 'a1', title: 'Book dentist appointment', priority: 'high', repeat: false, starred: true, list: 'Personal', listColor: '#F59E0B', completed: false },
  { id: 'a2', title: 'Pay gym membership', priority: 'medium', repeat: 'monthly_set', starred: false, list: 'Gym Sessions', listColor: '#10B981', completed: false },
  { id: 'a3', title: 'Swedish lesson – Wednesday', time: '6:00 PM', priority: 'normal', repeat: 'weekly_set', starred: true, list: 'Swedish Lessons', listColor: '#3B82F6', completed: false },
  { id: 'a4', title: 'Check shifts', time: '9:00 AM', priority: 'high', repeat: false, starred: false, list: 'Work Shifts', listColor: '#A855F7', completed: false },
  { id: 'a5', title: 'Go to the gym', priority: 'normal', repeat: 'weekly_list', starred: false, list: 'Gym Sessions', listColor: '#10B981', completed: false },
  { id: 'a6', title: 'Meal prep', priority: 'normal', repeat: 'weekly_list', starred: false, list: 'Personal', listColor: '#F59E0B', completed: true },
  { id: 'a7', title: 'Night shift – Ward B', time: '10:00 PM', priority: 'high', repeat: false, starred: true, list: 'Work Shifts', listColor: '#A855F7', completed: false },
  { id: 'a8', title: 'Call Mum', time: '7:00 PM', priority: 'normal', repeat: false, starred: false, list: 'Personal', listColor: '#F59E0B', completed: false },
];

const FILTERS = ['All', 'Today', 'Starred', 'Repeated'];

export default function AllTasksScreen() {
  const [tasks, setTasks] = useState(ALL_TASKS);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = tasks.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    if (filter === 'Starred') return matchSearch && t.starred;
    if (filter === 'Repeated') return matchSearch && t.repeat && t.repeat !== false;
    return matchSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader title="All Tasks" />

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            placeholderTextColor={COLORS.placeholder}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.countLabel}>{filtered.length} task{filtered.length !== 1 ? 's' : ''}</Text>
        {filtered.map((task) => (
          <TaskItem key={task.id} task={task} showWeeklyBadge={task.repeat === 'weekly_list'} />
        ))}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No tasks found</Text>
          </View>
        )}
        <View style={{ height: verticalScale(100) }} />
      </ScrollView>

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
        onAdd={(t) => setTasks((prev) => [t, ...prev])}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  searchRow: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(4),
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(12),
    borderWidth: 1.5,
    borderColor: COLORS.border,
    height: verticalScale(44),
    gap: scale(8),
  },
  searchIcon: { fontSize: moderateScale(16) },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: moderateScale(14),
  },
  filterScroll: { maxHeight: verticalScale(50) },
  filterContent: {
    paddingHorizontal: scale(16),
    gap: scale(8),
    paddingVertical: verticalScale(8),
  },
  filterChip: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: { color: COLORS.textSecondary, fontSize: moderateScale(13), fontWeight: '500' },
  filterTextActive: { color: COLORS.textInverse, fontWeight: '700' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: scale(16), paddingTop: verticalScale(8) },
  countLabel: {
    color: COLORS.textTertiary,
    fontSize: moderateScale(12),
    fontWeight: '500',
    marginBottom: verticalScale(10),
  },
  empty: { alignItems: 'center', paddingTop: verticalScale(60) },
  emptyEmoji: { fontSize: moderateScale(40), marginBottom: verticalScale(12) },
  emptyText: { color: COLORS.textSecondary, fontSize: moderateScale(15) },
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
});
