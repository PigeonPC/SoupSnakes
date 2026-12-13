
import { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    View,
    FlatList,
    ScrollView,
    ActivityIndicator,
    Pressable
} from 'react-native';

import {
    Search,
    Plus,
    Check,
    ChevronDown,
    ChevronUp
} from 'lucide-react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { subscribeToNotes } from '../services/noteService';
import { subscribeToTags } from '../services/tagService';
import { colors } from '../theme/colors';

export default function NotesScreen({ navigation }) {
    const insets = useSafeAreaInsets();

    const [notes, setNotes] = useState(null);
    const [tags, setTags] = useState(null);
    const [search, setSearch] = useState('');
    const [selectedTagId, setSelectedTagId] = useState(null);
    const [error, setError] = useState('');
    const [tagsExpanded, setTagsExpanded] = useState(false);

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
        return (
            <View style={styles.centered}>
                <Text style={styles.emptyText}>{error}</Text>
            </View>
        );
    }

    if (notes === null || tags === null) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator
                    size="large"
                    color={colors.text}
                />
            </View>
        );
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

    const activeTag = tags.find((tag) => tag.id === activeTagId);

    const visibleTags = activeTag
        ? [
            activeTag,
            ...tags.filter((tag) => tag.id !== activeTagId).slice(0, 1)
        ]
        : tags.slice(0, 2);

    const hiddenTags = tags.filter(
        (tag) => !visibleTags.some((visible) => visible.id === tag.id)
    );

    function renderTagFilter(tag) {
        return (
            <Pressable
                key={tag.id}
                style={[
                    styles.filter,
                    { backgroundColor: tag.color }
                ]}
                onPress={() => setSelectedTagId(
                    activeTagId === tag.id ? null : tag.id
                )}
                accessibilityRole="button"
                accessibilityState={{
                    selected: activeTagId === tag.id
                }}
            >
                {activeTagId === tag.id && (
                    <Check size={15} color={colors.text} />
                )}

                <Text
                    style={styles.filterText}
                    numberOfLines={1}
                >
                    {tag.name}
                </Text>
            </Pressable>
        );
    }

    return (
        <View style={styles.container}>

            <View style={styles.searchContainer}>
                <Search
                    size={21}
                    color={colors.text}
                    strokeWidth={1.8}
                />

                <TextInput
                    style={styles.search}
                    placeholder="Search notes..."
                    placeholderTextColor="#8C8075"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <View style={styles.filterSection}>
                <View style={styles.filters}>
                    <Pressable
                        style={[
                            styles.filter,
                            activeTagId === null && styles.activeAll
                        ]}
                        onPress={() => setSelectedTagId(null)}
                        accessibilityRole="button"
                        accessibilityState={{
                            selected: activeTagId === null
                        }}
                    >
                        <Text style={[
                            styles.filterText,
                            activeTagId === null && styles.activeAllText
                        ]}>
                            All
                        </Text>
                    </Pressable>

                    {visibleTags.map(renderTagFilter)}

                    {hiddenTags.length > 0 && (
                        <Pressable
                            style={styles.filter}
                            onPress={() => setTagsExpanded(!tagsExpanded)}
                            accessibilityRole="button"
                            accessibilityLabel="Show or hide more tags"
                            accessibilityState={{
                                expanded: tagsExpanded
                            }}
                        >
                            <Text style={styles.filterText}>
                                {tagsExpanded
                                    ? 'Less'
                                    : `+${hiddenTags.length}`}
                            </Text>

                            {tagsExpanded ? (
                                <ChevronUp
                                    size={15}
                                    color={colors.text}
                                />
                            ) : (
                                <ChevronDown
                                    size={15}
                                    color={colors.text}
                                />
                            )}
                        </Pressable>
                    )}

                    <Pressable
                        style={styles.tagButton}
                        onPress={() => navigation.navigate('Tags')}
                        accessibilityRole="button"
                        accessibilityLabel="Manage tags"
                    >
                        <Plus size={21} color={colors.text} />
                    </Pressable>
                </View>

                {tagsExpanded && hiddenTags.length > 0 && (
                    <ScrollView
                        style={styles.expandedTags}
                        contentContainerStyle={styles.filters}
                        keyboardShouldPersistTaps="handled"
                    >
                        {hiddenTags.map(renderTagFilter)}
                    </ScrollView>
                )}
            </View>

            <FlatList
                style={styles.list}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={styles.noteRow}
                data={filteredNotes}
                numColumns={2}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={styles.noteShadow}>
                        <Pressable
                            style={styles.note}
                            onPress={() => navigation.navigate(
                                'NoteDetail',
                                { noteId: item.id }
                            )}
                            accessibilityRole="button"
                        >
                            <Text
                                style={styles.title}
                                numberOfLines={2}
                            >
                                {item.title}
                            </Text>

                            {item.text !== '' && (
                                <Text
                                    style={styles.noteText}
                                    numberOfLines={2}
                                >
                                    {item.text}
                                </Text>
                            )}

                            <View style={styles.noteTags}>
                                {tags
                                    .filter((tag) =>
                                        item.tagIds.includes(tag.id)
                                    )
                                    .map((tag) => (
                                        <View
                                            key={tag.id}
                                            style={[
                                                styles.noteTag,
                                                { backgroundColor: tag.color }
                                            ]}
                                        >
                                            <Text style={styles.noteTagText}>
                                                {tag.name}
                                            </Text>
                                        </View>
                                    ))}
                            </View>
                        </Pressable>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        {notes.length === 0
                            ? 'No notes yet.'
                            : 'No matching notes.'}
                    </Text>
                }
            />

            <View style={[
                styles.addButtonShadow,
                { bottom: insets.bottom + 16 }
            ]}>
                <Pressable
                    style={styles.addButton}
                    onPress={() => navigation.navigate('CreateNote')}
                    accessibilityRole="button"
                    accessibilityLabel="Create note"
                >
                    <Plus
                        size={28}
                        color={colors.text}
                        strokeWidth={2}
                    />
                </Pressable>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: colors.background,
        gap: 14,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
        padding: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        gap: 10,
        minHeight: 48,
    },
    search: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        paddingVertical: 10,
    },
    filterSection: {
        gap: 8,
    },
    filters: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
    },
    expandedTags: {
        maxHeight: 150,
    },
    filter: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 10,
        gap: 5,
        maxWidth: 140,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
        flexShrink: 1,
    },
    activeAll: {
        backgroundColor: colors.text,
    },
    activeAllText: {
        color: colors.background,
    },
    tagButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 10,
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingBottom: 80,
    },
    noteRow: {
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    noteShadow: {
        width: '48%',
        backgroundColor: colors.border,
        borderRadius: 12,
        paddingRight: 3,
        paddingBottom: 4,
    },
    note: {
        flex: 1,
        minHeight: 112,
        backgroundColor: colors.surface,
        padding: 12,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 12,
        gap: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
    },
    noteText: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.text,
    },
    noteTags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 'auto',
    },
    noteTag: {
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 6,
    },
    noteTagText: {
        fontSize: 11,
        color: colors.text,
    },
    emptyText: {
        fontSize: 15,
        color: colors.text,
        textAlign: 'center',
        paddingVertical: 24,
    },
    addButtonShadow: {
        position: 'absolute',
        right: 16,
        backgroundColor: colors.border,
        borderRadius: 14,
        paddingRight: 3,
        paddingBottom: 4,
    },
    addButton: {
        width: 56,
        height: 56,
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
