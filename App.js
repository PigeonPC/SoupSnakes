import { useState, useEffect } from 'react';
import { View, Text, Button, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/firebase';
import { getRoom } from './src/services/roomService';
import { logout } from './src/services/authService';
import AppNavigator from './src/navigation/AppNavigator';

import { useFonts } from 'expo-font';
import { LilitaOne_400Regular } from '@expo-google-fonts/lilita-one';
import { colors } from './src/theme/colors';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {

    const [fontsLoaded, fontError] = useFonts({
        LilitaOne: LilitaOne_400Regular,
    });

    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);
    const [roomAccess, setRoomAccess] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setInitializing(false);
        });

        return unsubscribe;
    }, []);

    useEffect(() => {
        if (!user) {
            setRoomAccess(null);
            return;
        }

        let active = true;

        async function checkRoomAccess() {
            try {
                await getRoom();

                if (active) {
                    setRoomAccess({ user, allowed: true });
                }
            } catch (error) {
                if (active) {
                    setRoomAccess({ user, allowed: false });
                }
            }
        }

        checkRoomAccess();

        return () => {
            active = false;
        };
    }, [user]);

    async function handleLogout() {
        try {
            await logout();
        } catch (error) {
            Alert.alert('Error', 'Unable to log out.');
        }
    }

    if (fontError) {
        throw fontError;
    }

    if (!fontsLoaded || initializing || (user && roomAccess?.user !== user)) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (user && !roomAccess.allowed) {
        return (
            <View style={styles.container}>
                <Text>Unable to access SoupSnakes.</Text>
                <Text>Check your membership and internet connection.</Text>
                <Button title="Log out" onPress={handleLogout} />
            </View>
        );
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <AppNavigator user={user} />
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 16,
        backgroundColor: colors.background,
    },

});