// src/navigation/RootNavigator.tsx

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen, { RootStackParamList } from '../screens/splash/SplashScreen';
import AuthNavigator from './AuthNavigator';   // Login/Signup stack
// import AppNavigator from './AppNavigator';     // Main app (tabs, etc.)

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        {/* <Stack.Screen name="Main" component={AppNavigator} /> */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;