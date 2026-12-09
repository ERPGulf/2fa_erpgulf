import { getItem, setItem } from 'expo-secure-store';

// Set once the user taps Continue on the welcome screen, so it only shows on
// the first launch after install.
const WELCOME_SEEN_KEY = 'welcome_seen';

export function hasSeenWelcome(): boolean {
    return getItem(WELCOME_SEEN_KEY) === '1';
}

export function markWelcomeSeen(): void {
    setItem(WELCOME_SEEN_KEY, '1');
}
