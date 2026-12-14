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
const iosFrameworks = ['expo-build-properties', { ios: { useFrameworks: 'dynamic', usePrecompiledModules: false } }];

// Android: Kotlin's incremental build cache kept losing compiled classes of the
// modules built from source (expo-constants' ConstantsModule), failing the
// build with "Unresolved reference". A full Kotlin compile each build avoids it.
const { withGradleProperties } = require('expo/config-plugins');
function withoutKotlinIncremental(appConfig) {
    return withGradleProperties(appConfig, (gradle) => {
        gradle.modResults = gradle.modResults.filter(
            (item) => !(item.type === 'property' && item.key === 'kotlin.incremental'),
        );
        gradle.modResults.push({ type: 'property', key: 'kotlin.incremental', value: 'false' });
        return gradle;
    });
}

module.exports = ({ config }) => {
    const android = firebaseFile('GOOGLE_SERVICES_JSON', 'google-services.json');
    const ios = firebaseFile('GOOGLE_SERVICE_INFO_PLIST', 'GoogleService-Info.plist');
    const plugins = [...(config.plugins ?? []), iosFrameworks, withoutKotlinIncremental];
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
