import { Redirect, router } from 'expo-router';

import { askNotificationPermission } from '@/features/notifications/services/notification-permission';
import WelcomeScreen from '@/features/welcome/components/welcome-screen';
import { hasSeenWelcome, markWelcomeSeen } from '@/features/welcome/services/welcome-seen';

/** First launch: the welcome design with Continue. Every later launch: home. */
export default function Start() {
    if (hasSeenWelcome()) {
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
