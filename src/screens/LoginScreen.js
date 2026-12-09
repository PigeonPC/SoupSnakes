import { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button } from 'react-native';
import { login } from '../services/authService';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        setError('');
        setLoading(true);

        try {
            await login(email.trim(), password);
        } catch (error) {
            setError('Unable to log in. Please check your credentials and connection.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>SoupSnakes</Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            {error !== '' && (
                <Text style={styles.error}>{error}</Text>
            )}

            <Button
                title={loading ? 'Logging in...' : 'Log in'}
                onPress={handleLogin}
                disabled={loading || !email.trim() || !password}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        gap: 16,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 24,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    error: {
        color: 'red',
    },
});