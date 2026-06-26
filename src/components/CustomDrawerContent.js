// src/components/CustomDrawerContent.js
import React,{useState,useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../theme/colors';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';



const MENU_ITEMS = [
  {
    key: 'MyDay',
    label: 'My Day',
    icon: '☀️',
    badge: 5,
    description: "Today's tasks",
  },
  {
    key: 'WeeklyTasks',
    label: 'Weekly Tasks',
    icon: '📅',
    badge: 3,
    description: 'Flexible weekly items',
  },
  {
    key: 'AllTasks',
    label: 'All Tasks',
    icon: '✅',
    badge: null,
    description: null,
  },
  {
    key: 'ProjectLists',
    label: 'Project Lists',
    icon: '📋',
    badge: null,
    description: null,
  },
];

const PROJECT_LISTS = [
  { key: 'work', label: 'Work Shifts', color: '#A855F7', count: 4 },
  { key: 'gym', label: 'Gym Sessions', color: '#10B981', count: 2 },
  { key: 'personal', label: 'Personal', color: '#F59E0B', count: 7 },
  { key: 'swedish', label: 'Swedish Lessons', color: '#3B82F6', count: 1 },
];

export default function CustomDrawerContent(props) {
  const { state, navigation } = props;
  const activeRoute = state.routes[state.index].name;
   const [dbUser, setDbUser] = useState(null);
  const user = auth().currentUser;
  const email = user?.email;

 useEffect(() => {
    if (!user) return;
    const unsubscribe = firestore()
      .collection('users')
      .doc(user.uid)
      .onSnapshot((documentSnapshot) => {
        if (documentSnapshot.exists) {
          setDbUser(documentSnapshot.data());
        }
      }, (error) => {
        console.log("Error fetching user profile:", error);
      });

    return () => unsubscribe(); 
  }, [user]);

  const userName = dbUser?.userName || "Loading...";

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>CG</Text>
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
                {item.badge ? (
                  <View style={[styles.badge, isActive && styles.badgeActive]}>
                    <Text
                      style={[
                        styles.badgeText,
                        isActive && styles.badgeTextActive,
                      ]}
                    >
                      {item.badge}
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
          {PROJECT_LISTS.map((list) => (
            <TouchableOpacity
              key={list.key}
              style={styles.listItem}
              activeOpacity={0.7}
            >
              <View
                style={[styles.listDot, { backgroundColor: list.color }]}
              />
              <Text style={styles.listLabel}>{list.label}</Text>
              <Text style={styles.listCount}>{list.count}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.newListButton} activeOpacity={0.7}>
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
        <TouchableOpacity style={styles.footerItem} activeOpacity={0.7}>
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
