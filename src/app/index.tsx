import { AuthenticatorScreen } from '@erpgulf/authenticator';
import { View } from 'react-native';

/** Codes, scanning and sign-in approvals: the whole app. */
export default function Home() {
    return (
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <AuthenticatorScreen />
        </View>
    );
}
