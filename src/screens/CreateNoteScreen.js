
import { useState, useLayoutEffect, useCallback } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    Pressable,
    Alert,
    KeyboardAvoidingView,
    ScrollView
} from 'react-native';

import { createNote } from '../services/noteService';
import { auth } from '../firebase';
import { colors } from '../theme/colors';

export default function CreateNoteScreen({ navigation }) {
    const [title, setTitle] = useState('');
    const [text, setText] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSave = useCallback(async () => {
        if (saving || !title.trim()) {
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
    }, [title, text, saving, navigation]);

    useLayoutEffect(() => {
        const disabled = saving || !title.trim();

        navigation.setOptions({
            headerRight: () => (
                <Pressable
                    style={[
                        styles.saveButton,
                        disabled && styles.disabled
                    ]}
                    onPress={handleSave}
                    disabled={disabled}
                    accessibilityRole="button"
                >
                    <Text style={styles.saveText}>
                        {saving ? 'Saving...' : 'Save'}
                    </Text>
                </Pressable>
            )
        });
    }, [navigation, handleSave, saving, title]);

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior="padding"
        >
            <ScrollView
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
    saveButton: {
        backgroundColor: colors.primary,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 9,
        paddingHorizontal: 18,
        paddingVertical: 8,
    },
    saveText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    disabled: {
        opacity: 0.45,
    },
});
