// src/navigation/AuthNavigator.tsx

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 👇 Apne auth screens import karo
import LoginScreen from '../screens/auth/LoginScreen'; 
// import SignupScreen from '../screens/auth/SignupScreen';
// Agar forgot password screen hai to:
// import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// 🔹 Auth stack ke param types
export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
  ForgotPassword: {
    email?: string;
  } | undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,             // full-screen auth UI
        animation: 'fade',              // smooth transition
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;