// src/screens/ProjectListsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  TextInput,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import CustomHeader from '../components/CustomHeader';
import { COLORS } from '../theme/colors';

const LIST_COLORS = ['#A855F7', '#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#EC4899', '#14B8A6'];

const INITIAL_LISTS = [
  {
    id: 'l1',
    name: 'Work Shifts',
    color: '#A855F7',
    icon: '🏥',
    taskCount: 4,
    completedCount: 1,
  },
  {
    id: 'l2',
    name: 'Gym Sessions',
    color: '#10B981',
    icon: '🏋️',
    taskCount: 2,
    completedCount: 0,
  },
  {
    id: 'l3',
    name: 'Personal',
    color: '#F59E0B',
    icon: '🌟',
    taskCount: 7,
    completedCount: 3,
  },
  {
    id: 'l4',
    name: 'Swedish Lessons',
    color: '#3B82F6',
    icon: '🇸🇪',
    taskCount: 1,
    completedCount: 0,
  },
];

export default function ProjectListsScreen() {
  const [lists, setLists] = useState(INITIAL_LISTS);
  const [modalVisible, setModalVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(LIST_COLORS[0]);

  const handleCreateList = () => {
    if (!newListName.trim()) return;
    setLists((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: newListName.trim(),
        color: newListColor,
        icon: '📋',
        taskCount: 0,
        completedCount: 0,
      },
    ]);
    setNewListName('');
    setNewListColor(LIST_COLORS[0]);
    setModalVisible(false);
  };

  const totalTasks = lists.reduce((s, l) => s + l.taskCount, 0);
  const totalDone = lists.reduce((s, l) => s + l.completedCount, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Project Lists"
        rightAction={{ icon: '＋', onPress: () => setModalVisible(true) }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Overall Progress</Text>
            <Text style={styles.progressPct}>
              {totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0}%
            </Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${totalTasks > 0 ? (totalDone / totalTasks) * 100 : 0}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressSub}>
            {totalDone} of {totalTasks} tasks completed
          </Text>
        </View>

        {/* List cards */}
        <Text style={styles.sectionLabel}>MY LISTS · {lists.length}</Text>
        {lists.map((list) => {
          const pct =
            list.taskCount > 0
              ? (list.completedCount / list.taskCount) * 100
              : 0;
          return (
            <TouchableOpacity
              key={list.id}
              style={styles.listCard}
              activeOpacity={0.8}
            >
              <View
                style={[styles.listIconContainer, { backgroundColor: list.color + '22' }]}
              >
                <Text style={styles.listIcon}>{list.icon}</Text>
              </View>
              <View style={styles.listCardContent}>
                <View style={styles.listCardTop}>
                  <Text style={styles.listCardName}>{list.name}</Text>
                  <Text style={styles.listCardCount}>
                    {list.completedCount}/{list.taskCount}
                  </Text>
                </View>
                <View style={styles.listProgressBg}>
                  <View
                    style={[
                      styles.listProgressFill,
                      { width: `${pct}%`, backgroundColor: list.color },
                    ]}
                  />
                </View>
              </View>
              <View style={[styles.listArrow, { backgroundColor: list.color + '15' }]}>
                <Text style={[styles.listArrowText, { color: list.color }]}>›</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={styles.newListBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.newListBtnIcon}>＋</Text>
          <Text style={styles.newListBtnText}>Create a new list</Text>
        </TouchableOpacity>

        <View style={{ height: verticalScale(60) }} />
      </ScrollView>

      {/* Create List Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.handleBar} />
            <Text style={styles.sheetTitle}>New List</Text>

            <TextInput
              style={styles.input}
              placeholder="List name..."
              placeholderTextColor={COLORS.placeholder}
              value={newListName}
              onChangeText={setNewListName}
              autoFocus
            />

            <Text style={styles.colorLabel}>Pick a colour</Text>
            <View style={styles.colorRow}>
              {LIST_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    newListColor === c && styles.colorDotActive,
                  ]}
                  onPress={() => setNewListColor(c)}
                >
                  {newListColor === c && (
                    <Text style={styles.colorCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.sheetActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.createBtn,
                  !newListName.trim() && styles.createBtnDisabled,
                ]}
                onPress={handleCreateList}
                disabled={!newListName.trim()}
              >
                <Text style={styles.createText}>Create List</Text>
              </TouchableOpacity>
            </View>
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
  progressCard: {
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(16),
    padding: scale(16),
    marginBottom: verticalScale(20),
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  progressTitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  progressPct: {
    color: COLORS.textInverse,
    fontSize: moderateScale(22),
    fontWeight: '800',
  },
  progressBarBg: {
    height: verticalScale(6),
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    marginBottom: verticalScale(8),
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.textInverse,
    borderRadius: 3,
  },
  progressSub: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: moderateScale(11),
  },
  sectionLabel: {
    color: COLORS.primary,
    fontSize: moderateScale(11),
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: verticalScale(12),
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: moderateScale(14),
    padding: scale(14),
    marginBottom: verticalScale(10),
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    gap: scale(12),
  },
  listIconContainer: {
    width: moderateScale(46),
    height: moderateScale(46),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  listIcon: { fontSize: moderateScale(22) },
  listCardContent: { flex: 1 },
  listCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  listCardName: {
    color: COLORS.textPrimary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  listCardCount: { color: COLORS.textSecondary, fontSize: moderateScale(12) },
  listProgressBg: {
    height: verticalScale(4),
    backgroundColor: COLORS.borderLight,
    borderRadius: 2,
  },
  listProgressFill: { height: '100%', borderRadius: 2 },
  listArrow: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  listArrowText: { fontSize: moderateScale(20), fontWeight: '300' },
  newListBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(14),
    borderWidth: 2,
    borderColor: COLORS.primaryBorder,
    borderStyle: 'dashed',
    gap: scale(8),
    marginTop: verticalScale(4),
  },
  newListBtnIcon: { color: COLORS.primary, fontSize: moderateScale(18) },
  newListBtnText: {
    color: COLORS.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(26,10,78,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    padding: scale(20),
    paddingBottom: verticalScale(36),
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
  colorLabel: {
    color: COLORS.textSecondary,
    fontSize: moderateScale(12),
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: verticalScale(10),
    textTransform: 'uppercase',
  },
  colorRow: {
    flexDirection: 'row',
    gap: scale(10),
    marginBottom: verticalScale(20),
  },
  colorDot: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(17),
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: COLORS.textPrimary,
  },
  colorCheck: { color: COLORS.textInverse, fontSize: moderateScale(14), fontWeight: '700' },
  sheetActions: { flexDirection: 'row', gap: scale(10) },
  cancelBtn: {
    flex: 1,
    paddingVertical: verticalScale(13),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
  },
  cancelText: { color: COLORS.textSecondary, fontSize: moderateScale(15), fontWeight: '600' },
  createBtn: {
    flex: 2,
    paddingVertical: verticalScale(13),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  createBtnDisabled: { opacity: 0.4 },
  createText: { color: COLORS.textInverse, fontSize: moderateScale(15), fontWeight: '700' },
});
