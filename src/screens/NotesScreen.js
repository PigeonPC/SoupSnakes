import { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    Button,
    FlatList,
    ActivityIndicator,
    Pressable
} from 'react-native';
import { subscribeToNotes } from '../services/noteService';

export default function NotesScreen({ navigation }) {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = subscribeToNotes(
            (updatedNotes) => {
                setNotes(updatedNotes);
                setLoading(false);
            },
            (error) => {
                setError('Unable to load notes.');
                setLoading(false);
            }
        );

        return unsubscribe;
    }, []);

    return (
        <View style={styles.container}>
            <Button
                title="New note"
                onPress={() => navigation.navigate('CreateNote')}
            />

            {loading ? (
                <ActivityIndicator size="large" />
            ) : error ? (
                <Text>{error}</Text>
            ) : (
                <FlatList
                    data={notes}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <Pressable
                            style={styles.note}
                            onPress={() => navigation.navigate('NoteDetail', {
                                noteId: item.id
                            })}
                        >
                            <Text style={styles.title}>
                                {item.title}
                            </Text>

                            <Text numberOfLines={2}>
                                {item.text}
                            </Text>
                        </Pressable>
                    )}
                    ListEmptyComponent={
                        <Text>No notes yet.</Text>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#fff',
        gap: 16,
    },
    note: {
        padding: 16,
        backgroundColor: '#f2f2f2',
        borderRadius: 8,
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
});