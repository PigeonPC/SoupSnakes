
import { useState } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    Pressable,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    ActivityIndicator
} from 'react-native';

import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

import { login } from '../services/authService';
import { colors } from '../theme/colors';
import KiwiLogo from '../components/KiwiLogo';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const disabled = loading || !email.trim() || !password;

    async function handleLogin() {
        if (disabled) {
            return;
        }

        setError('');
        setLoading(true);

        try {
            await login(email.trim(), password);
        } catch (error) {
            setError(
                'Unable to log in. Please check your credentials and connection.'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.brand}>
                    <KiwiLogo width={100} />

                    <Text style={styles.title}>
                        SoupSnakes
                    </Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.formTitle}>
                        Log in
                    </Text>

                    <View style={styles.field}>
                        <Text style={styles.label}>Email</Text>

                        <View style={styles.inputContainer}>
                            <Mail
                                size={20}
                                color={colors.text}
                                strokeWidth={1.8}
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Email address"
                                placeholderTextColor="#8C8075"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                autoCorrect={false}
                                keyboardType="email-address"
                                editable={!loading}
                            />
                        </View>
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Password</Text>

                        <View style={styles.inputContainer}>
                            <Lock
                                size={20}
                                color={colors.text}
                                strokeWidth={1.8}
                            />

                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor="#8C8075"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!loading}
                                returnKeyType="go"
                                onSubmitEditing={handleLogin}
                            />

                            <Pressable
                                style={styles.eyeButton}
                                onPress={() =>
                                    setShowPassword(!showPassword)
                                }
                                accessibilityRole="button"
                                accessibilityLabel={
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                            >
                                {showPassword ? (
                                    <EyeOff size={20} color={colors.text} />
                                ) : (
                                    <Eye size={20} color={colors.text} />
                                )}
                            </Pressable>
                        </View>
                    </View>

                    {error !== '' && (
                        <Text style={styles.error}>
                            {error}
                        </Text>
                    )}

                    <View style={[
                        styles.buttonShadow,
                        disabled && styles.disabled
                    ]}>
                        <Pressable
                            style={styles.loginButton}
                            onPress={handleLogin}
                            disabled={disabled}
                            accessibilityRole="button"
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.text} />
                            ) : (
                                <Text style={styles.buttonText}>
                                    Log in
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        paddingVertical: 48,
        gap: 32,
    },
    brand: {
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontFamily: 'LilitaOne',
        fontSize: 42,
        color: colors.text,
        textAlign: 'center',
    },
    form: {
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 16,
        padding: 20,
        gap: 18,
    },
    formTitle: {
        fontSize: 24,
        fontWeight: '600',
        color: colors.text,
    },
    field: {
        gap: 6,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        minHeight: 50,
        gap: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        paddingVertical: 12,
    },
    eyeButton: {
        width: 36,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonShadow: {
        backgroundColor: colors.border,
        borderRadius: 10,
        paddingRight: 3,
        paddingBottom: 4,
    },
    loginButton: {
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 10,
        minHeight: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.text,
    },
    disabled: {
        opacity: 0.45,
    },
    error: {
        color: '#A83F36',
        fontSize: 14,
        lineHeight: 20,
    },
});
