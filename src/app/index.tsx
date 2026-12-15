import { getPermissionsAsync } from 'expo-notifications';
import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';

import { askNotificationPermission } from '@/features/notifications/services/notification-permission';
import WelcomeScreen from '@/features/welcome/components/welcome-screen';
import { hasSeenWelcome, markWelcomeSeen } from '@/features/welcome/services/welcome-seen';

/**
 * First launch: the welcome design with Continue. Every later launch: home.
 * The welcome flag lives in the iOS Keychain, which survives deleting the app,
 * so the welcome screen also shows while notification permission is still
 * unanswered (a reinstall on iOS); otherwise iOS never asks.
 */
export default function Start() {
    const [showWelcome, setShowWelcome] = useState<boolean | null>(hasSeenWelcome() ? null : true);

    useEffect(() => {
        if (showWelcome !== null) {
            return;
        }
        getPermissionsAsync()
            .then((permission) => setShowWelcome(!permission.granted && permission.canAskAgain))
            .catch(() => setShowWelcome(false));
    }, [showWelcome]);

    if (showWelcome === null) {
        return null;
    }
    if (!showWelcome) {
        return <Redirect href="/home" />;
    }
    return (
        <WelcomeScreen
            showContinue
            onContinue={async () => {
                // Answered here, before home asks for fingerprint / screen lock.
                await askNotificationPermission();
                markWelcomeSeen();
                router.replace('/home');
            }}
        />
    );
}
