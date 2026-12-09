import { useState } from 'react';
import { StyleSheet, View, TextInput, Button, Alert } from 'react-native';
import { createNote } from '../services/noteService';
import { auth } from '../firebase';

export default function CreateNoteScreen({ navigation }) {
    const [title, setTitle] = useState('');
    const [text, setText] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSave() {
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
        <View style={styles.container}>
            <TextInput
                style={styles.titleInput}
                placeholder="Title"
                value={title}
                onChangeText={setTitle}
            />

            <TextInput
                style={styles.textInput}
                placeholder="Write your note..."
                value={text}
                onChangeText={setText}
                multiline
                textAlignVertical="top"
            />

            <Button
                title={saving ? 'Saving...' : 'Save'}
                onPress={handleSave}
                disabled={saving || !title.trim()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        gap: 16,
        backgroundColor: '#fff',
    },
    titleInput: {
        fontSize: 24,
        fontWeight: 'bold',
        padding: 8,
    },
    textInput: {
        fontSize: 16,
        minHeight: 200,
        padding: 8,
    },
});