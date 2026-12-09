import { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    ActivityIndicator,
    Button,
    Alert
} from 'react-native';
import {
    subscribeToNote,
    updateNote,
    deleteNote
} from '../services/noteService';
import { auth } from '../firebase';
import { usePreventRemove } from '@react-navigation/native';
import { subscribeToItems } from '../services/itemService';

export default function NoteDetailScreen({ route, navigation }) {
    const { noteId } = route.params;

    const [note, setNote] = useState(null);
    const [draft, setDraft] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [items, setItems] = useState([]);
    const [itemsLoading, setItemsLoading] = useState(true);
    const [itemsError, setItemsError] = useState('');

    const hasChanges = Object.keys(draft).length > 0;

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
        const unsubscribe = subscribeToNote(
            noteId,
            (updatedNote) => {
                setNote(updatedNote);
                setLoading(false);
            },
            (error) => {
                setError('Unable to load note.');
                setLoading(false);
            }
        );

        return unsubscribe;
    }, [noteId]);


    useEffect(() => {
        const unsubscribe = subscribeToItems(
            noteId,
            (updatedItems) => {
                setItems(updatedItems);
                setItemsLoading(false);
            },
            (error) => {
                console.error('Unable to load items:', error);
                setItemsError('Unable to load checklist.');
                setItemsLoading(false);
            }
        );

        return unsubscribe;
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
                            console.error('Delete note error:', error);
                            Alert.alert('Error', error.message);
                        } finally {
                            setDeleting(false);
                        }
                    }
                }
            ]
        );
    }

    if (deleting) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" />
                <Text>Deleting note...</Text>
            </View>
        );
    }

    if (loading) {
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
        <View style={styles.container}>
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

            <View style={styles.checklist}>
                {itemsLoading ? (
                    <ActivityIndicator size="small" />
                ) : itemsError ? (
                    <Text>{itemsError}</Text>
                ) : (
                    items.map((item) => (
                        <View key={item.id} style={styles.item}>
                            <Text style={styles.checkbox}>
                                {item.checked ? '☑' : '☐'}
                            </Text>

                            <Text
                                style={[
                                    styles.itemText,
                                    item.checked && styles.checkedText
                                ]}
                            >
                                {item.text}
                            </Text>
                        </View>
                    ))
                )}
            </View>

            <Button
                title={saving ? 'Saving...' : 'Save'}
                onPress={handleSave}
                disabled={saving || !hasChanges || !title.trim()}
            />

            <Button
                title="Delete note"
                color="#c62828"
                onPress={handleDelete}
                disabled={saving || deleting || hasChanges}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fff',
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
    checklist: {
        gap: 8,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    checkbox: {
        fontSize: 24,
    },
    itemText: {
        flex: 1,
        fontSize: 16,
    },
    checkedText: {
        textDecorationLine: 'line-through',
        color: '#888',
    },
});