import { Platform } from 'react-native';

import { debugLog } from '@/shared/utils/logger';

const PUSH_API =
    '/api/method/whatsapp_saudi.whatsapp_saudi.doctype.whatsapp_saudi.whatsapp_saudi.get_or_update_employee_token';
const LOG_SCOPE = 'notifications/employee-token';

const APP_VERSION: string = require('../../../../app.json').expo.version;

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
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');
    try {
        const response = await fetch(`${server.replace(/\/+$/u, '')}${PUSH_API}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            credentials: 'omit',
            body,
        });
        debugLog(LOG_SCOPE, `${response.status} ${user} @ ${server}`, await response.clone().text());
        return response.ok;
    } catch (error) {
        debugLog(LOG_SCOPE, `Failed ${user} @ ${server}`, String(error));
        return false;
    }
}
