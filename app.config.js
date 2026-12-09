/* global module, require, process, __dirname */
// Adds Firebase only when its config file is in this folder, so the app still
// builds without it (codes work; pushes do not). Download the files from the
// Firebase console (Project settings → Your apps) for the app ID in app.json:
// google-services.json for Android, GoogleService-Info.plist for iOS. They
// are git-ignored. On EAS Build, store each as a file variable
// (GOOGLE_SERVICES_JSON, GOOGLE_SERVICE_INFO_PLIST).
const { existsSync } = require('node:fs');
const { join } = require('node:path');

function firebaseFile(variable, name) {
    const fromEnv = process.env[variable];
    if (fromEnv && existsSync(fromEnv)) {
        return fromEnv;
    }
    return existsSync(join(__dirname, name)) ? `./${name}` : undefined;
}

// react-native-firebase's iOS pods need dynamic frameworks.
const iosFrameworks = ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }];

module.exports = ({ config }) => {
    const android = firebaseFile('GOOGLE_SERVICES_JSON', 'google-services.json');
    const ios = firebaseFile('GOOGLE_SERVICE_INFO_PLIST', 'GoogleService-Info.plist');
    const plugins = [...(config.plugins ?? []), iosFrameworks];
    if (!android && !ios) {
        return { ...config, plugins };
    }
    return {
        ...config,
        android: {
            ...config.android,
            ...(android ? { googleServicesFile: android } : {}),
        },
        ios: {
            ...config.ios,
            ...(ios ? { googleServicesFile: ios } : {}),
        },
        plugins: [...plugins, '@react-native-firebase/app', '@react-native-firebase/messaging'],
    };
};
