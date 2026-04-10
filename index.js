/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

if (typeof ErrorUtils !== 'undefined' && ErrorUtils.setGlobalHandler) {
  const prev = ErrorUtils.getGlobalHandler && ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error, isFatal) => {
    console.error('[VatsClinic] JS', isFatal ? 'FATAL' : 'error', error);
    if (prev) {
      prev(error, isFatal);
    }
  });
}

AppRegistry.registerComponent(appName, () => App);
