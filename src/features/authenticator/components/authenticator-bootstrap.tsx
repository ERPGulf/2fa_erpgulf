import { handleNotification, refreshAuthenticatorPush } from '@erpgulf/authenticator';
import { useEffect } from 'react';

import { getPushMessaging, getPushToken } from '@/features/notifications/services/push-messaging';
import { debugLog } from '@/shared/utils/logger';

const LOG_SCOPE = 'authenticator';

/**
 * Hands "Login Attempt" pushes that arrive while the app is open to the
 * authenticator, which opens the sign-in request, and sends a new FCM token to
 * the sites the authenticator is registered with.
 *
 * Renders nothing; belongs inside AuthenticatorProvider.
 */
export default function AuthenticatorBootstrap(): null {
    useEffect(() => {
        // Development only: the FCM token, for Firebase "Send test message".
        void getPushToken().then((token) => debugLog(LOG_SCOPE, 'FCM push token', token ?? 'none'));

        const push = getPushMessaging();
        if (!push) {
            return;
        }
        const stopMessages = push.lib.onMessage(push.messaging, (message) => {
            handleNotification(message);
        });
        const stopTokens = push.lib.onTokenRefresh(push.messaging, () => {
            void refreshAuthenticatorPush();
        });
        return () => {
            stopMessages();
            stopTokens();
        };
    }, []);

    return null;
}
