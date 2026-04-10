/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import {
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  // useSafeAreaInsets,
} from 'react-native-safe-area-context';
import React, { Component, useEffect, useRef } from 'react';
import { enableScreens } from 'react-native-screens';
import RNBootSplash from 'react-native-bootsplash';
import LoginScreen from './src/screens/auth/LoginScreen';

// No React Navigation native-stack in the tree yet; keep native screens off to avoid startup
// native crashes until MainActivity uses RNScreensFragmentFactory + BootSplash per library docs.
enableScreens(false);

type ErrorBoundaryState = { hasError: boolean; message: string };

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[App] Uncaught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorWrap}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorBody}>{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <LoginScreenWithEntranceAnimation />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const ENTRANCE_MS = 200;
const ENTRANCE_EASING = Easing.out(Easing.cubic);

function LoginScreenWithEntranceAnimation() {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(22)).current;

  useEffect(() => {
    RNBootSplash.hide({ fade: false }).catch(() => {});
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: ENTRANCE_MS,
        easing: ENTRANCE_EASING,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: ENTRANCE_MS,
        easing: ENTRANCE_EASING,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.loginEntrance,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}>
      <LoginScreen />
    </Animated.View>
  );
}

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
// });

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loginEntrance: {
    flex: 1,
  },
  errorWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#c00',
    marginBottom: 8,
  },
  errorBody: {
    fontSize: 14,
    color: '#333',
  },
});

export default App;
