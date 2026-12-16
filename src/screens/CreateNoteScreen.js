import { useState } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    ActivityIndicator
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNote } from '../services/noteService';
import { auth } from '../firebase';
import { colors } from '../theme/colors';

export default function CreateNoteScreen({ navigation }) {
    const insets = useSafeAreaInsets();

    const [title, setTitle] = useState('');
    const [text, setText] = useState('');
    const [saving, setSaving] = useState(false);

    const saveDisabled = saving || !title.trim();

    async function handleSave() {
        if (saveDisabled) {
            return;
        }

        setSaving(true);

        try {
            const noteRef = await createNote(
                title.trim(),
                text,
                auth.currentUser.uid
            );

            navigation.replace('NoteDetail', {
                noteId: noteRef.id
            });
        } catch (error) {
            Alert.alert('Error', 'Unable to save note.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.note}>
                    <TextInput
                        style={styles.title}
                        placeholder="Title"
                        placeholderTextColor="#8C8075"
                        value={title}
                        onChangeText={setTitle}
                        editable={!saving}
                        multiline
                    />

                    <TextInput
                        style={styles.text}
                        placeholder="Write your note..."
                        placeholderTextColor="#8C8075"
                        value={text}
                        onChangeText={setText}
                        multiline
                        textAlignVertical="top"
                        editable={!saving}
                    />
                </View>
            </ScrollView>

            <View style={[
                styles.footer,
                { paddingBottom: insets.bottom + 16 }
            ]}>
                <View style={[
                    styles.saveShadow,
                    saveDisabled && styles.inactiveShadow
                ]}>
                    <Pressable
                        style={[
                            styles.saveButton,
                            saveDisabled && styles.inactiveSaveButton
                        ]}
                        onPress={handleSave}
                        disabled={saveDisabled}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: saveDisabled }}
                    >
                        {saving ? (
                            <>
                                <ActivityIndicator
                                    size="small"
                                    color={colors.text}
                                />
                                <Text style={styles.saveText}>
                                    Saving...
                                </Text>
                            </>
                        ) : (
                            <Text style={styles.saveText}>
                                Save note
                            </Text>
                        )}
                    </Pressable>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scroll: {
        flex: 1,
    },
    container: {
        flexGrow: 1,
        padding: 16,
        gap: 16,
    },
    note: {
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 14,
        padding: 16,
        gap: 14,
    },
    title: {
        fontSize: 26,
        fontWeight: '600',
        color: colors.text,
        padding: 0,
    },
    text: {
        fontSize: 16,
        lineHeight: 24,
        minHeight: 90,
        color: colors.text,
        padding: 0,
    },
    footer: {
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: colors.background,
    },
    saveShadow: {
        backgroundColor: colors.border,
        borderRadius: 12,
        overflow: 'hidden',
        paddingRight: 3,
        paddingBottom: 4,
    },
    saveButton: {
        flexDirection: 'row',
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 12,
        minHeight: 50,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 12,
        gap: 8,
    },
    inactiveShadow: {
        backgroundColor: 'transparent',
    },
    inactiveSaveButton: {
        backgroundColor: colors.surface,
        borderWidth: 1.5,
    },
    saveText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
});