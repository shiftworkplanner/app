// src/components/CustomDrawerContent.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { onSnapshot } from '@react-native-firebase/firestore';
import { userDocRef } from '../services/firestore';
import useTasks from '../hooks/useTasks';
import useLists from '../hooks/useLists';
import { bucketTasksForMyDay, bucketTasksForPeriodScreen } from '../utils/recurrence';

const MENU_ITEMS = [
  { key: 'MyDay', label: 'My Day', icon: '☀️', bucket: 'today', description: "Today's tasks" },
  { key: 'WeeklyTasks', label: 'Weekly Tasks', icon: '📅', bucket: 'weekly_list', description: 'Flexible weekly items' },
  { key: 'MonthlyTasks', label: 'Monthly Tasks', icon: '🗓️', bucket: 'monthly_list', description: 'Flexible monthly items' },
  { key: 'YearlyTasks', label: 'Yearly Tasks', icon: '📊', bucket: 'yearly_list', description: 'Flexible yearly items' },
  { key: 'AllTasks', label: 'All Tasks', icon: '✅', bucket: null, description: null },
  { key: 'ProjectLists', label: 'Project Lists', icon: '📋', bucket: null, description: null },
];

export default function CustomDrawerContent(props) {
  const { state, navigation } = props;
  const activeRoute = state.routes[state.index].name;
  const [dbUser, setDbUser] = useState(null);
  const user = getAuth().currentUser;
  const email = user?.email;

  const { tasks } = useTasks();
  const { lists } = useLists();

  useEffect(() => {
    if (!user) return undefined;
    const unsubscribe = onSnapshot(
      userDocRef(user.uid),
      (documentSnapshot) => {
        if (documentSnapshot.exists()) {
          setDbUser(documentSnapshot.data());
        }
      },
      (error) => {
        console.log('Error fetching user profile:', error);
      },
    );
    return unsubscribe;
  }, [user]);

  const userName = dbUser?.userName || 'Loading...';

  const badgeCounts = useMemo(() => {
    const myDay = bucketTasksForMyDay(tasks);
    const monthly = bucketTasksForPeriodScreen(tasks, new Date(), ['monthly_list']);
    const yearly = bucketTasksForPeriodScreen(tasks, new Date(), ['yearly_list', 'yearly_month']);
    return {
      today: myDay.today.length,
      weekly_list: myDay.weekly.length,
      monthly_list: monthly.pending.length,
      yearly_list: yearly.pending.length,
    };
  }, [tasks]);

  const listCounts = useMemo(() => {
    const counts = {};
    tasks.forEach((t) => {
      if (!t.listId) return;
      counts[t.listId] = (counts[t.listId] || 0) + (t.completed ? 0 : 1);
    });
    return counts;
  }, [tasks]);

  const handleSignOut = () => {
    signOut(getAuth());
  };

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {userName && userName !== 'Loading...' ? userName.slice(0, 2).toUpperCase() : 'CG'}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.nameTxt}>{userName}</Text>
          <Text style={styles.userEmail}>{email}</Text>
        </View>
      </View>

      <DrawerContentScrollView
        {...props}
        scrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Main navigation items */}
        <View style={styles.section}>
          {MENU_ITEMS.map((item) => {
            const isActive = activeRoute === item.key;
            const badge = item.bucket ? badgeCounts[item.bucket] : null;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.menuItem, isActive && styles.menuItemActive]}
                onPress={() => navigation.navigate(item.key)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <View style={styles.menuLabelContainer}>
                  <Text
                    style={[
                      styles.menuLabel,
                      isActive && styles.menuLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.description ? (
                    <Text style={styles.menuDescription}>{item.description}</Text>
                  ) : null}
                </View>
                {badge ? (
                  <View style={[styles.badge, isActive && styles.badgeActive]}>
                    <Text
                      style={[
                        styles.badgeText,
                        isActive && styles.badgeTextActive,
                      ]}
                    >
                      {badge}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* My Lists */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MY LISTS</Text>
          {lists.map((list) => (
            <TouchableOpacity
              key={list.id}
              style={styles.listItem}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ProjectLists')}
            >
              <View
                style={[styles.listDot, { backgroundColor: list.color }]}
              />
              <Text style={styles.listLabel}>{list.name}</Text>
              <Text style={styles.listCount}>{listCounts[list.id] || 0}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.newListButton}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('ProjectLists')}
          >
            <Text style={styles.newListIcon}>＋</Text>
            <Text style={styles.newListText}>New list</Text>
          </TouchableOpacity>
        </View>
      </DrawerContentScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerItem} activeOpacity={0.7}>
          <Text style={styles.footerIcon}>⚙️</Text>
          <Text style={styles.footerText}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerItem} activeOpacity={0.7} onPress={handleSignOut}>
          <Text style={styles.footerIcon}>🚪</Text>
          <Text style={styles.footerText}>Sign out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.drawerBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: verticalScale(52),
    paddingBottom: verticalScale(20),
    paddingHorizontal: scale(20),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.drawerDivider,
  },
  avatarContainer: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  avatarText: {
    color: COLORS.textInverse,
    fontSize: moderateScale(15),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerInfo: {
    flex: 1,
  },
  nameTxt: {
    color: COLORS.drawerText,
    fontSize: moderateScale(15),
    fontWeight: '600',
  },
  userEmail: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(11),
    marginTop: verticalScale(2),
  },
  scrollContent: {
    paddingVertical: verticalScale(8),
  },
  section: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
  },
  sectionTitle: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(10),
    fontWeight: '700',
    letterSpacing: 1.2,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(8),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(11),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(10),
    marginBottom: verticalScale(2),
  },
  menuItemActive: {
    backgroundColor: COLORS.drawerActive,
  },
  menuIcon: {
    fontSize: moderateScale(18),
    width: scale(30),
  },
  menuLabelContainer: {
    flex: 1,
    marginLeft: scale(4),
  },
  menuLabel: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(14),
    fontWeight: '500',
  },
  menuLabelActive: {
    color: COLORS.drawerText,
    fontWeight: '700',
  },
  menuDescription: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: moderateScale(10),
    marginTop: verticalScale(1),
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: moderateScale(10),
    minWidth: scale(22),
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    alignItems: 'center',
  },
  badgeActive: {
    backgroundColor: COLORS.primaryLight,
  },
  badgeText: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(11),
    fontWeight: '700',
  },
  badgeTextActive: {
    color: COLORS.textInverse,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.drawerDivider,
    marginHorizontal: scale(20),
    marginVertical: verticalScale(8),
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(10),
    marginBottom: verticalScale(2),
  },
  listDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginRight: scale(12),
  },
  listLabel: {
    flex: 1,
    color: COLORS.drawerSubText,
    fontSize: moderateScale(13),
    fontWeight: '500',
  },
  listCount: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: moderateScale(12),
  },
  newListButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(10),
    marginTop: verticalScale(4),
  },
  newListIcon: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(16),
    width: scale(22),
    marginRight: scale(12),
  },
  newListText: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(13),
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: scale(12),
    paddingBottom: verticalScale(28),
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: COLORS.drawerDivider,
    gap: scale(4),
  },
  footerItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
    gap: scale(6),
  },
  footerIcon: {
    fontSize: moderateScale(16),
  },
  footerText: {
    color: COLORS.drawerSubText,
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
});
