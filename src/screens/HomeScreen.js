import { StyleSheet, Text, View, Button, Alert } from 'react-native';
import { logout } from '../services/authService';

export default function HomeScreen({ navigation }) {

    async function handleLogout() {
        try {
            await logout();
        } catch (error) {
            Alert.alert('Error', 'Unable to log out.');
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>SoupSnakes</Text>

            <Button
                title="Open notes"
                onPress={() => navigation.navigate('Notes')}
            />

            <Button
                title="Log out"
                onPress={handleLogout}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        gap: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
    },
});