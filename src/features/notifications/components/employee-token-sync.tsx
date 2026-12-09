import { useAuthenticator } from '@erpgulf/authenticator';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { saveEmployeePushToken } from '@/features/notifications/services/employee-push-token';
import { getPushToken } from '@/features/notifications/services/push-messaging';

const CHECK_EVERY_MS = 5_000;

// Each site + user + token is sent once per app run.
const sent = new Set<string>();

/**
 * Also saves this phone's FCM token through the employee app's API for every
 * scanned account: the site and the user come from the account's QR code. Runs
 * at start, when the app returns to the foreground, a few seconds after an
 * account is added, and when Firebase gives a new token.
 *
 * Renders nothing; belongs inside AuthenticatorProvider.
 */
export default function EmployeeTokenSync(): null {
    const { core } = useAuthenticator();

    useEffect(() => {
        let running = false;
        const sync = async () => {
            if (running) {
                return;
            }
            running = true;
            try {
                const token = await getPushToken();
                if (!token) {
                    return;
                }
                for (const account of await core.listAccounts()) {
                    if (!account.server) {
                        continue; // Code-only account: no site to send to.
                    }
                    const key = `${account.server}|${account.user}|${token}`;
                    if (!sent.has(key) && (await saveEmployeePushToken(account.server, account.user, token))) {
                        sent.add(key);
                    }
                }
            } catch {
                // Never break the app; the next check tries again.
            } finally {
                running = false;
            }
        };

        void sync();
        const timer = setInterval(() => void sync(), CHECK_EVERY_MS);
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                void sync();
            }
        });
        return () => {
            clearInterval(timer);
            subscription.remove();
        };
    }, [core]);

    return null;
}
