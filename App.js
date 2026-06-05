import { View, Text, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native';

import Navigation from './Navigation/Navigation'
import InitialScreen from './Screens/InitialScreen/InitialScreen';
import Login from './Screens/Login/Login';
import Registration from './Screens/Registration/Registration';
import AddTask from './Screens/Task/AddTask';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';


const Stack = createNativeStackNavigator();

export default function App() {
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
    <NavigationContainer>
      <Stack.Navigator  screenOptions={{ headerShown: false }}>
        {!user || !user.emailVerified ? (
  <>
        <Stack.Screen name='InitialScreen' component={InitialScreen} />
        <Stack.Screen name='Login' component={Login} />
        <Stack.Screen name="Registration" component={Registration} />
</>
) : (
    <>
        <Stack.Screen name='MainNavigation' component={Navigation} />
        <Stack.Screen name="AddTask" component={AddTask} />
</>
)}

      </Stack.Navigator>
    </NavigationContainer>
  )
}