// The app's entry (package.json "main"). Runs before any screen renders, and
// also when Android starts the app in the background for a push or a
// notification button, without rendering.
import './src/shared/debug/api-logger';
import 'expo-router/entry';

import { setUpAuthenticator } from './src/features/authenticator/services/authenticator-setup';
import { getPushMessaging } from './src/features/notifications/services/push-messaging';

// Configures @erpgulf/authenticator and its Allow / Deny notification buttons
// before the first screen renders.
setUpAuthenticator();
// Registers Firebase's background message handler at startup, as Firebase
// requires, so a "Login Attempt" push that arrives while the app is closed
// gets its Allow / Deny buttons.
getPushMessaging();
