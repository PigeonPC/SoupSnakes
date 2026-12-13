import { useState, useEffect } from 'react';

import {
    StyleSheet,
    View,
    Text,
    TextInput,
    ActivityIndicator,
    Button,
    Alert,
    KeyboardAvoidingView,
    ScrollView
} from 'react-native';

import {
    subscribeToNote,
    updateNote,
    deleteNote
} from '../services/noteService';

import { auth } from '../firebase';

import { usePreventRemove } from '@react-navigation/native';

import Checklist from '../components/Checklist';
import TagPicker from '../components/TagPicker';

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

    async function handleSave() {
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
        return <ActivityIndicator size="large" />;
    }

    if (error) {
        return <Text>{error}</Text>;
    }

    if (!note) {
        return <Text>Note not found.</Text>;
    }

    const title = titleDraft ?? note.title;
    const text = textDraft ?? note.text;

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior="padding"
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <TextInput
                    style={styles.title}
                    value={title}
                    onChangeText={(value) =>
                        setTitleDraft(value === note.title ? null : value)
                    }
                    placeholder="Title"
                    editable={!saving}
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
                    multiline
                    textAlignVertical="top"
                    editable={!saving}
                />

                <Checklist
                    noteId={noteId}
                    busy={busy}
                    onSavingChange={setContentSaving}
                />

                {contentSaving && <Text>Updating note...</Text>}

                <Button
                    title={saving ? 'Saving...' : 'Save'}
                    onPress={handleSave}
                    disabled={busy || !hasChanges || !title.trim()}
                />

                <Button
                    title="Delete note"
                    color="#c62828"
                    onPress={handleDelete}
                    disabled={busy || hasChanges}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flexGrow: 1,
        padding: 20,
        gap: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        padding: 0,
    },
    text: {
        fontSize: 16,
        minHeight: 200,
        padding: 0,
    },
});