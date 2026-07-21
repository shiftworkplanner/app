// src/screens/AllTasksScreen.js
import React, { useMemo, useState } from 'react';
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
import { getAuth } from '@react-native-firebase/auth';
import CustomHeader from '../components/CustomHeader';
import TaskItem from '../components/TaskItem';
import AddTaskModal from '../components/AddTaskModal';
import { COLORS } from '../theme/colors';
import useTasks from '../hooks/useTasks';
import useLists from '../hooks/useLists';
import { bucketTasksForMyDay, enrichTaskForDisplay } from '../utils/recurrence';
import { toggleOneOffCompletion, toggleFixedOccurrence, setPeriodStatus } from '../services/tasksService';

const FIXED_TYPES = ['everyday', 'weekly_set', 'monthly_set', 'yearly_set'];
const FILTERS = ['All', 'Today', 'Starred', 'Repeated'];

export default function AllTasksScreen() {
  const { tasks } = useTasks();
  const { listsById } = useLists();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const uid = getAuth().currentUser?.uid;
  const now = useMemo(() => new Date(), []);

  const todayIds = useMemo(() => {
    const buckets = bucketTasksForMyDay(tasks, now);
    return new Set(buckets.today.map((t) => t.id));
  }, [tasks, now]);

  const enriched = useMemo(
    () => tasks.map((t) => enrichTaskForDisplay(t, now)).filter((t) => !t.inactive),
    [tasks, now],
  );

  const filtered = enriched.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'Starred') return !!t.starred;
    if (filter === 'Repeated') return t.repeatType !== 'none';
    if (filter === 'Today') return todayIds.has(t.id);
    return true;
  });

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

  const withList = (task) => {
    const list = task.listId ? listsById[task.listId] : null;
    return { ...task, list: list?.name || null, listColor: list?.color || COLORS.textTertiary };
  };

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
          <TaskItem
            key={task.id}
            task={withList(task)}
            showWeeklyBadge={task.repeatType !== 'none' && task.repeatType !== 'everyday'}
            onToggle={(_, next) => handleToggle(task, next)}
          />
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
