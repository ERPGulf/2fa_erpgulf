import { showLoginNotification } from '@erpgulf/authenticator';
import { Platform } from 'react-native';

import { debugLog } from '@/shared/utils/logger';

type MessagingLib = typeof import('@react-native-firebase/messaging');
type Messaging = ReturnType<MessagingLib['getMessaging']>;
export type RemoteMessage = Parameters<Parameters<MessagingLib['onMessage']>[1]>[0];

/** React Native Firebase Messaging's modular functions plus the instance they take. */
export type PushMessaging = {
    lib: MessagingLib;
    messaging: Messaging;
};

const LOG_SCOPE = 'notifications/messaging';

let cached: PushMessaging | null | undefined;

/**
 * Firebase Messaging, or null where it is not set up (web, or a build made
 * without google-services.json / GoogleService-Info.plist; see app.config.js).
 * Loaded lazily on purpose: a missing module should cost push notifications,
 * not the whole app.
 */
export function getPushMessaging(): PushMessaging | null {
    if (cached !== undefined) {
        return cached;
    }
    cached = null;
    if (Platform.OS === 'web') {
        return cached;
    }
    try {
        // A synchronous lazy load is the point here: see the comment above.
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const lib = require('@react-native-firebase/messaging') as MessagingLib;
        const messaging = lib.getMessaging();
        // Firebase runs a background task for each push that arrives while the
        // app is in the background or closed. A data-only "Login Attempt" push
        // is shown by the authenticator, with Allow / Deny; other pushes are
        // shown by the system. Set here because creating the instance is what
        // registers that task; index.ts calls this at startup.
        lib.setBackgroundMessageHandler(messaging, async (message) => {
            await showLoginNotification(message);
        });
        cached = { lib, messaging };
    } catch (error) {
        debugLog(LOG_SCOPE, 'Messaging unavailable', (error as Error)?.message);
    }
    return cached;
}

/** This device's FCM token, or null where Firebase Messaging is unavailable. */
export async function getPushToken(): Promise<string | null> {
    const push = getPushMessaging();
    if (!push) {
        return null;
    }
    try {
        return await push.lib.getToken(push.messaging);
    } catch {
        return null;
    }
}
