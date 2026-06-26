import React, { useState , useEffect} from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import DrawerNavigator from './DrawerNavigator';
import { COLORS } from '../theme/colors';
import InitialScreen from '../screens/InitialScreen';
import Login from '../screens/LoginScreen';
import Registration from '../screens/RegisterationScreen';
import ForgetPassword from '../screens/ForgetPassword';


const Stack = createNativeStackNavigator();


export default function AppNavigator() {

  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState();

  // Handle user state changes
  function handleAuthStateChanged(user) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    const subscriber = onAuthStateChanged(getAuth(), handleAuthStateChanged);
    return subscriber; // unsubscribe on unmount
  }, []);


  if (initializing) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="purple" />
      </View>
    )
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      <NavigationContainer>
         <Stack.Navigator  screenOptions={{ headerShown: false }}>
         {!user || !user.emailVerified ? (
  <>
        <Stack.Screen name='InitialScreen' component={InitialScreen} />
        <Stack.Screen name='Login' component={Login} />
        <Stack.Screen name="Registration" component={Registration} />
         <Stack.Screen name="ForgetPassword" component={ForgetPassword} />
</>
) : (
    <>
       <Stack.Screen name='DrawerNavigator' component={DrawerNavigator} />
</>
)}
      </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
