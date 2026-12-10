import { getPermissionsAsync, requestPermissionsAsync } from 'expo-notifications';

import { debugLog } from '@/shared/utils/logger';

const LOG_SCOPE = 'notifications/permission';

/**
 * Asks for permission to show notifications (Android 13+ and iOS need the
 * user's yes before any push or Allow / Deny notification can appear). The
 * system shows its prompt only while the answer is still open; after a "Don't
 * allow" the user turns it on in the phone's settings. Resolves once the user
 * has answered. Never throws.
 *
 * Called from Continue on the welcome screen, not on the home screen: there
 * the authenticator asks for fingerprint / screen lock at once, and a
 * permission dialog on top of that prompt cancels it ("Could not confirm it's
 * you").
 */
export async function askNotificationPermission(): Promise<void> {
    try {
        const current = await getPermissionsAsync();
        if (current.granted || !current.canAskAgain) {
            debugLog(LOG_SCOPE, current.granted ? 'Granted' : 'Denied; enable in Settings');
            return;
        }
        const answer = await requestPermissionsAsync();
        debugLog(LOG_SCOPE, answer.granted ? 'Granted' : 'Denied');
    } catch (error) {
        debugLog(LOG_SCOPE, 'Request failed', String(error));
    }
}
