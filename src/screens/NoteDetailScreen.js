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

export default function NoteDetailScreen({ route, navigation }) {
    const { noteId } = route.params;

    const [note, setNote] = useState(null);
    const [draft, setDraft] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [checklistSaving, setChecklistSaving] = useState(false);

    const hasChanges = Object.keys(draft).length > 0;
    const busy = saving || deleting || checklistSaving;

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

    function changeField(field, value) {
        setDraft((currentDraft) => {
            const initialValue =
                currentDraft[field]?.initialValue ?? note[field];

            const nextDraft = { ...currentDraft };

            if (value === initialValue) {
                delete nextDraft[field];
            } else {
                nextDraft[field] = {
                    initialValue: initialValue,
                    value: value
                };
            }

            return nextDraft;
        });
    }

    async function handleSave() {
        const changes = {};

        if (draft.title &&
            draft.title.value.trim() !== draft.title.initialValue) {
            changes.title = draft.title.value.trim();
        }

        if (draft.text) {
            changes.text = draft.text.value;
        }

        if (Object.keys(changes).length === 0) {
            setDraft({});
            return;
        }

        setSaving(true);

        try {
            await updateNote(noteId, changes, auth.currentUser.uid);
            setDraft({});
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

    const title = draft.title?.value ?? note.title;
    const text = draft.text?.value ?? note.text;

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
                    onChangeText={(value) => changeField('title', value)}
                    placeholder="Title"
                    editable={!saving}
                />

                <TextInput
                    style={styles.text}
                    value={text}
                    onChangeText={(value) => changeField('text', value)}
                    placeholder="Write your note..."
                    multiline
                    textAlignVertical="top"
                    editable={!saving}
                />

                <Checklist
                    noteId={noteId}
                    busy={busy}
                    onSavingChange={setChecklistSaving}
                />

                {checklistSaving && <Text>Updating checklist...</Text>}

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