
import { useState, useEffect, useLayoutEffect, useCallback } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    ActivityIndicator,
    Pressable,
    Alert,
    KeyboardAvoidingView,
    ScrollView
} from 'react-native';

import { Trash2 } from 'lucide-react-native';

import {
    subscribeToNote,
    updateNote,
    deleteNote
} from '../services/noteService';

import { auth } from '../firebase';
import { usePreventRemove } from '@react-navigation/native';

import Checklist from '../components/Checklist';
import TagPicker from '../components/TagPicker';
import { colors } from '../theme/colors';

export default function NoteDetailScreen({ route, navigation }) {
    const { noteId } = route.params;

    const [note, setNote] = useState(null);
    const [titleDraft, setTitleDraft] = useState(null);
    const [textDraft, setTextDraft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [contentSaving, setContentSaving] = useState(false);

    const hasChanges = titleDraft !== null || textDraft !== null;
    const busy = saving || deleting || contentSaving;

    const title = titleDraft ?? note?.title ?? '';
    const text = textDraft ?? note?.text ?? '';

    usePreventRemove(hasChanges, ({ data }) => {
        Alert.alert(
            'Unsaved changes',
            'Do you want to discard your unsaved changes?',
            [
                {
                    text: 'Keep editing',
                    style: 'cancel'
                },
                {
                    text: 'Discard',
                    style: 'destructive',
                    onPress: () => navigation.dispatch(data.action)
                }
            ]
        );
    });

    useEffect(() => {
        return subscribeToNote(
            noteId,
            (updatedNote) => {
                setNote(updatedNote);
                setLoading(false);
            },
            () => {
                setError('Unable to load note.');
                setLoading(false);
            }
        );
    }, [noteId]);

    const handleSave = useCallback(async () => {
        if (!note) {
            return;
        }

        const changes = {};

        if (titleDraft !== null && titleDraft.trim() !== note.title) {
            changes.title = titleDraft.trim();
        }

        if (textDraft !== null && textDraft !== note.text) {
            changes.text = textDraft;
        }

        setSaving(true);

        try {
            if (Object.keys(changes).length > 0) {
                await updateNote(noteId, changes, auth.currentUser.uid);
            }

            setTitleDraft(null);
            setTextDraft(null);
        } catch (error) {
            console.error('Unable to save note:', error);
            Alert.alert('Error', 'Unable to save note.');
        } finally {
            setSaving(false);
        }
    }, [noteId, note, titleDraft, textDraft]);

    useLayoutEffect(() => {
        const disabled = busy || !hasChanges || !title.trim();

        navigation.setOptions({
            headerRight: () => (
                note && !loading && !deleting && !error ? (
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
                ) : null
            )
        });
    }, [
        navigation,
        note,
        loading,
        deleting,
        error,
        busy,
        hasChanges,
        title,
        saving,
        handleSave
    ]);

    function handleDelete() {
        Alert.alert(
            'Delete note',
            'This note will be deleted for both of you. Are you sure?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setDeleting(true);

                        try {
                            await deleteNote(noteId);

                            if (navigation.isFocused()) {
                                navigation.goBack();
                            }
                        } catch (error) {
                            console.error('Unable to delete note:', error);
                            Alert.alert('Error', 'Unable to delete note.');
                        } finally {
                            setDeleting(false);
                        }
                    }
                }
            ]
        );
    }

    if (loading || deleting) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.text} />
            </View>
        );
    }

    if (error || !note) {
        return (
            <View style={styles.centered}>
                <Text style={styles.message}>
                    {error || 'Note not found.'}
                </Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior="padding"
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={[
                    styles.note,
                    { backgroundColor: note.color ?? colors.surface }
                ]}>
                    <TextInput
                        style={styles.title}
                        value={title}
                        onChangeText={(value) =>
                            setTitleDraft(value === note.title ? null : value)
                        }
                        placeholder="Title"
                        placeholderTextColor="#8C8075"
                        editable={!saving}
                        multiline
                    />

                    <TagPicker
                        noteId={noteId}
                        tagIds={note.tagIds}
                        busy={busy}
                        onSavingChange={setContentSaving}
                    />

                    <TextInput
                        style={styles.text}
                        value={text}
                        onChangeText={(value) =>
                            setTextDraft(value === note.text ? null : value)
                        }
                        placeholder="Write your note..."
                        placeholderTextColor="#8C8075"
                        multiline
                        textAlignVertical="top"
                        editable={!saving}
                    />

                    <View style={styles.divider} />

                    <Checklist
                        noteId={noteId}
                        busy={busy}
                        onSavingChange={setContentSaving}
                    />
                </View>

                {contentSaving && (
                    <Text style={styles.message}>
                        Updating note...
                    </Text>
                )}

                <Pressable
                    style={[
                        styles.deleteButton,
                        (busy || hasChanges) && styles.disabled
                    ]}
                    onPress={handleDelete}
                    disabled={busy || hasChanges}
                    accessibilityRole="button"
                >
                    <Trash2 size={17} color="#A83F36" />

                    <Text style={styles.deleteText}>
                        Delete note
                    </Text>
                </Pressable>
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
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    note: {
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
    divider: {
        height: 1,
        backgroundColor: colors.border,
        opacity: 0.15,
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
    deleteButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        gap: 8,
        padding: 12,
    },
    deleteText: {
        fontSize: 14,
        color: '#A83F36',
    },
    message: {
        color: colors.text,
        fontSize: 14,
        textAlign: 'center',
    },
});
