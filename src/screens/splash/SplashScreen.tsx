// src/screens/splash/SplashScreen.tsx

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// 🔹 Apni root stack routes yaha define karo
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;   // Login / Signup stack
  Main: undefined;   // App main / Tab navigator
};

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  useEffect(() => {
    const init = async () => {
      // Yaha future me tu:
      // - token check
      // - profile fetch
      // - app config load
      // sab kar sakta hai

      // Dummy wait 2 seconds
      // await new Promise(resolve => setTimeout(resolve, 2000));

      const isLoggedIn = false; // TODO: apni auth logic se replace kar

      navigation.reset({
        index: 0,
        routes: [{ name: isLoggedIn ? 'Main' : 'Auth' }],
      });
    };

    init();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />

      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/images/logo.jpg')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>My Awesome App</Text>
        <Text style={styles.tagline}>Loading your experience...</Text>
      </View>

      <View style={styles.bottomArea}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Please wait</Text>
      </View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // dark blue/gray
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 1,
  },
  tagline: {
    marginTop: 4,
    fontSize: 14,
    color: '#9CA3AF',
  },
  bottomArea: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: '#9CA3AF',
  },
});