import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { createDrawerNavigator } from '@react-navigation/drawer';

import MyDayScreen from '../screens/MyDayScreen';
import WeeklyTasksScreen from '../screens/WeeklyTasksScreen';
import MonthlyTasksScreen from '../screens/MonthlyTasksScreen';
import YearlyTasksScreen from '../screens/YearlyTasksScreen';
import ProjectListsScreen from '../screens/ProjectListsScreen';
import AllTasksScreen from '../screens/AllTasksScreen';
import CustomDrawerContent from '../components/CustomDrawerContent';
import { COLORS } from '../theme/colors';

const Drawer = createDrawerNavigator();

const DrawerNavigator = () => {
    
  return (
    <Drawer.Navigator
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            headerShown: false,
            drawerType: 'front',
            drawerStyle: { width: '78%' },
            overlayColor: 'rgba(0,0,0,0.5)',
          }}
          initialRouteName="MyDay"
        >
          <Drawer.Screen name="MyDay" component={MyDayScreen} />
          <Drawer.Screen name="WeeklyTasks" component={WeeklyTasksScreen} />
          <Drawer.Screen name="MonthlyTasks" component={MonthlyTasksScreen} />
          <Drawer.Screen name="YearlyTasks" component={YearlyTasksScreen} />
          <Drawer.Screen name="AllTasks" component={AllTasksScreen} />
          <Drawer.Screen name="ProjectLists" component={ProjectListsScreen} />
        </Drawer.Navigator>
  )
}

export default DrawerNavigator

const styles = StyleSheet.create({})