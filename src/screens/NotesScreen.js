import { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    Button,
    FlatList,
    ActivityIndicator,
    Pressable
} from 'react-native';

import { subscribeToNotes } from '../services/noteService';
import { subscribeToTags } from '../services/tagService';

export default function NotesScreen({ navigation }) {
    const [notes, setNotes] = useState(null);
    const [tags, setTags] = useState(null);
    const [search, setSearch] = useState('');
    const [selectedTagId, setSelectedTagId] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribeNotes = subscribeToNotes(
            setNotes,
            () => setError('Unable to load notes.')
        );

        const unsubscribeTags = subscribeToTags(
            setTags,
            () => setError('Unable to load tags.')
        );

        return () => {
            unsubscribeNotes();
            unsubscribeTags();
        };
    }, []);

    if (error) {
        return <Text>{error}</Text>;
    }

    if (notes === null || tags === null) {
        return <ActivityIndicator size="large" />;
    }

    const searchText = search.trim().toLowerCase();

    const activeTagId = tags.some(
        (tag) => tag.id === selectedTagId
    ) ? selectedTagId : null;

    const filteredNotes = notes.filter((note) => {
        const matchesSearch =
            note.title.toLowerCase().includes(searchText) ||
            note.text.toLowerCase().includes(searchText);

        const matchesTag =
            activeTagId === null ||
            note.tagIds.includes(activeTagId);

        return matchesSearch && matchesTag;
    });

    return (
        <View style={styles.container}>
            <Button
                title="New note"
                onPress={() => navigation.navigate('CreateNote')}
            />

            <Button
                title="Manage tags"
                onPress={() => navigation.navigate('Tags')}
            />

            <TextInput
                style={styles.search}
                placeholder="Search notes..."
                value={search}
                onChangeText={setSearch}
            />

            <View style={styles.tags}>
                <Pressable
                    style={[
                        styles.tag,
                        activeTagId === null && styles.selectedTag
                    ]}
                    onPress={() => setSelectedTagId(null)}
                >
                    <Text>All</Text>
                </Pressable>

                {tags.map((tag) => (
                    <Pressable
                        key={tag.id}
                        style={[
                            styles.tag,
                            { backgroundColor: tag.color },
                            activeTagId === tag.id && styles.selectedTag
                        ]}
                        onPress={() => setSelectedTagId(
                            activeTagId === tag.id ? null : tag.id
                        )}
                    >
                        <Text>{tag.name}</Text>
                    </Pressable>
                ))}
            </View>

            <FlatList
                data={filteredNotes}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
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

                        <View style={styles.tags}>
                            {tags
                                .filter((tag) => item.tagIds.includes(tag.id))
                                .map((tag) => (
                                    <View
                                        key={tag.id}
                                        style={[
                                            styles.tag,
                                            { backgroundColor: tag.color }
                                        ]}
                                    >
                                        <Text>{tag.name}</Text>
                                    </View>
                                ))}
                        </View>
                    </Pressable>
                )}
                ListEmptyComponent={
                    <Text>
                        {notes.length === 0
                            ? 'No notes yet.'
                            : 'No matching notes.'}
                    </Text>
                }
            />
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
    search: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    tags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        backgroundColor: '#f2f2f2',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedTag: {
        borderColor: '#555',
    },
    note: {
        padding: 16,
        backgroundColor: '#f2f2f2',
        borderRadius: 8,
        marginBottom: 12,
        gap: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});