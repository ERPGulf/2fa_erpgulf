import { AuthenticatorProvider, LoginRequestModal } from '@erpgulf/authenticator';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AuthenticatorBootstrap from '@/features/authenticator/components/authenticator-bootstrap';
import EmployeeTokenSync from '@/features/notifications/components/employee-token-sync';

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            {/*
              Sign-in approvals: around the whole app, so a "Login Attempt"
              opens its Allow / Deny screen from any screen.
            */}
            <AuthenticatorProvider appName="ERPGulf Authenticator">
                <Stack screenOptions={{ headerShown: false }} />
                {/* Outside the navigator: push handling is app-wide, not per screen. */}
                <AuthenticatorBootstrap />
                <EmployeeTokenSync />
                {/* Full-screen Allow / Deny for a waiting sign-in request. */}
                <LoginRequestModal />
                <StatusBar style="dark" />
            </AuthenticatorProvider>
        </SafeAreaProvider>
    );
}
