import {
    configureAuthenticator,
    registerLoginNotificationActions,
    type AuthenticatorOptions,
} from '@erpgulf/authenticator';

import { getPushToken } from '@/features/notifications/services/push-messaging';

/**
 * Sent to each ERPNext site as `app_id` when the phone registers for sign-in
 * approvals. The site picks the Firebase project by it, so it must stay the
 * bundle ID / package name registered in Firebase (app.json).
 */
export const AUTHENTICATOR_APP_ID = 'com.erpgulf.authenticatorexample';

export function authenticatorOptions(): AuthenticatorOptions {
    return { appId: AUTHENTICATOR_APP_ID, getPushToken };
}

/**
 * Configures @erpgulf/authenticator and its Allow / Deny notification buttons.
 * Called from the entry file (index.ts) before anything renders: Android runs
 * that file without rendering when a notification button is tapped while the
 * app is closed. Never throws.
 */
export function setUpAuthenticator(): void {
    configureAuthenticator(authenticatorOptions());
    void registerLoginNotificationActions({ configure: authenticatorOptions });
}
