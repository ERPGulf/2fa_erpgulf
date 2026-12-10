import { Platform } from 'react-native';

import { debugLog } from '@/shared/utils/logger';

const PUSH_API =
    '/api/method/whatsapp_saudi.whatsapp_saudi.doctype.whatsapp_saudi.whatsapp_saudi.get_or_update_employee_token';
const LOG_SCOPE = 'notifications/employee-token';

// Sent exactly as the working curl request sends it.
const APP_VERSION = '1.01';

/**
 * Form value as curl's --data sends it: as typed (so `@` and `:` stay as they
 * are), escaping only the characters that would break the form itself.
 */
function formValue(value: string): string {
    return value.replace(/[%&+=\s]/gu, (char) => encodeURIComponent(char));
}

/**
 * Saves this phone's FCM token for `user` on `server` with the employee app's
 * API (whatsapp_saudi get_or_update_employee_token). True when the server
 * accepted it. Never throws.
 */
export async function saveEmployeePushToken(server: string, user: string, token: string): Promise<boolean> {
    const body = [
        ['token', token],
        ['platform', Platform.OS],
        ['app_version', APP_VERSION],
        ['user', user],
    ]
        .map(([key, value]) => `${key}=${formValue(value)}`)
        .join('&');
    // Same URL shape as the curl request: site, then `//api/...`.
    const url = `${server.replace(/\/+$/u, '')}/${PUSH_API}`;
    debugLog(LOG_SCOPE, `→ POST ${url}`, body);
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Cookie: 'sid=Guest',
            },
            credentials: 'omit',
            body,
        });
        debugLog(LOG_SCOPE, `← ${response.status} ${user} @ ${server}`, await response.clone().text());
        return response.ok;
    } catch (error) {
        debugLog(LOG_SCOPE, `Failed ${user} @ ${server}`, String(error));
        return false;
    }
}
