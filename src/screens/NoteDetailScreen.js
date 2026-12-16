
import { useState, useEffect } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    ActivityIndicator,
    Pressable,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
} from 'react-native';

import { Trash2, Check, } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    subscribeToNote,
    updateNote,
    deleteNote
} from '../services/noteService';
import { getUserDisplayName } from '../services/userService';

import { auth } from '../firebase';
import { usePreventRemove } from '@react-navigation/native';

import Checklist from '../components/Checklist';
import TagPicker from '../components/TagPicker';
import { colors } from '../theme/colors';

export default function NoteDetailScreen({ route, navigation }) {
    const { noteId } = route.params;
    const insets = useSafeAreaInsets();

    const [note, setNote] = useState(null);
    const [titleDraft, setTitleDraft] = useState(null);
    const [textDraft, setTextDraft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [contentSaving, setContentSaving] = useState(false);
    const [noteInfo, setNoteInfo] = useState(null);

    const hasChanges = titleDraft !== null || textDraft !== null;
    const busy = saving || deleting || contentSaving;

    const title = titleDraft ?? note?.title ?? '';
    const text = textDraft ?? note?.text ?? '';

    const saveDisabled = busy || !hasChanges || !title.trim();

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

    const createdById = note?.createdBy;
    const updatedById = note?.updatedBy;

    useEffect(() => {
        if (!createdById || !updatedById) {
            return;
        }

        let active = true;

        setNoteInfo(null);

        async function loadNoteInfo() {
            try {
                const createdBy = await getUserDisplayName(createdById);

                const updatedBy = updatedById === createdById
                    ? createdBy
                    : await getUserDisplayName(updatedById);

                if (active) {
                    setNoteInfo({ createdBy, updatedBy });
                }
            } catch (error) {
                if (active) {
                    setNoteInfo({
                        createdBy: 'Unknown user',
                        updatedBy: 'Unknown user'
                    });
                }
            }
        }

        loadNoteInfo();

        return () => {
            active = false;
        };
    }, [createdById, updatedById]);

    async function handleSave() {
        if (!note || saveDisabled) {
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
    }

    function formatDate(timestamp) {
        if (!timestamp) {
            return 'Pending';
        }

        return timestamp.toDate().toLocaleString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    }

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
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.note}>
                    <View>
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
                    </View>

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

                {noteInfo && (
                    <View style={styles.noteMetadata}>
                        <Text style={styles.metadataText}>
                            Created by {noteInfo.createdBy} · {formatDate(note.createdAt)}
                        </Text>

                        <Text style={styles.metadataText}>
                            Last edited by {noteInfo.updatedBy} · {formatDate(note.updatedAt)}
                        </Text>
                    </View>
                )}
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
                        ) : !hasChanges && !busy ? (
                            <>
                                <Check size={20} color={colors.text} />
                                <Text style={styles.saveText}>
                                    Saved
                                </Text>
                            </>
                        ) : (
                            <Text style={styles.saveText}>
                                {contentSaving ? 'Updating...' : 'Save changes'}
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
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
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
    divider: {
        height: 1,
        backgroundColor: colors.border,
        opacity: 0.15,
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
    noteMetadata: {
        alignItems: 'center',
        gap: 3,
    },
    metadataText: {
        fontSize: 12,
        color: '#786C62',
        textAlign: 'center',
    },
});
