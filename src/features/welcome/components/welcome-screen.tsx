import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// Figma "authenticator_splashscreen": ribbon, arrow and shield exported as one
// 4x image (314.7 × 200 dp in the design).
const illustration = require('@/assets/images/welcome-illustration.png');

const BUTTON_HEIGHT = 48;

type Props = {
    /** False while the screen is the splash: the button's space is kept, hidden. */
    showContinue: boolean;
    onContinue: () => void;
};

/** The splash design: the app illustration, and a Continue button that fades in. */
export default function WelcomeScreen({ showContinue, onContinue }: Props) {
    const insets = useSafeAreaInsets();
    const [buttonOpacity] = useState(() => new Animated.Value(showContinue ? 1 : 0));

    useEffect(() => {
        if (showContinue) {
            Animated.timing(buttonOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
        }
    }, [showContinue, buttonOpacity]);

    return (
        <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            <View style={styles.artArea}>
                <Image source={illustration} style={styles.illustration} resizeMode="contain" />
            </View>
            <Animated.View
                style={{ opacity: buttonOpacity }}
                pointerEvents={showContinue ? 'auto' : 'none'}
                accessibilityElementsHidden={!showContinue}>
                <Pressable
                    accessibilityRole="button"
                    onPress={onContinue}
                    style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
                    <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
                        <Defs>
                            <LinearGradient id="continue" x1="0" y1="0" x2="1" y2="0">
                                <Stop offset="0" stopColor="#77224C" />
                                <Stop offset="1" stopColor="#8E273B" />
                            </LinearGradient>
                        </Defs>
                        <Rect width="100%" height="100%" fill="url(#continue)" />
                    </Svg>
                    <Text style={styles.buttonText}>Continue</Text>
                </Pressable>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
    },
    // In the design the art sits a little above the middle of the screen.
    artArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 40,
    },
    illustration: {
        width: 314.7,
        height: 200,
    },
    button: {
        height: BUTTON_HEIGHT,
        borderRadius: 7,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 90,
    },
    buttonPressed: {
        opacity: 0.85,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '500',
    },
});
