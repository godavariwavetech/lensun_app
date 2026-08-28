/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// @react-native-firebase auto-initializes from GoogleService-Info.plist (iOS)
// and google-services.json (Android) — no manual initializeApp() call needed.

AppRegistry.registerComponent(appName, () => App);
