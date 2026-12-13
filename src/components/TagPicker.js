import { useState, useEffect } from 'react';
import {
    View,
    Text,
    Pressable,
    Button,
    Alert,
    ActivityIndicator,
    StyleSheet
} from 'react-native';
import {
    subscribeToTags,
    setTagSelected
} from '../services/tagService';
import { auth } from '../firebase';

export default function TagPicker({
    noteId,
    tagIds,
    busy,
    onSavingChange
}) {
    const [tags, setTags] = useState([]);
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        return subscribeToTags(
            (updatedTags) => {
                setTags(updatedTags);
                setLoading(false);
            },
            (error) => {
                console.error('Unable to load tags:', error);
                setError('Unable to load tags.');
                setLoading(false);
            }
        );
    }, []);

    async function handleToggleTag(tagId) {
        const selected = tagIds.includes(tagId);

        onSavingChange(true);

        try {
            await setTagSelected(
                noteId,
                tagId,
                !selected,
                auth.currentUser.uid
            );
        } catch (error) {
            console.error('Unable to update tags:', error);
            Alert.alert('Error', 'Unable to update tags.');
        } finally {
            onSavingChange(false);
        }
    }

    if (loading) {
        return <ActivityIndicator />;
    }

    if (error) {
        return <Text>{error}</Text>;
    }

    const visibleTags = expanded
        ? tags
        : tags.filter((tag) => tagIds.includes(tag.id));

    return (
        <View style={styles.container}>
            <View style={styles.tags}>
                {visibleTags.map((tag) => {
                    const selected = tagIds.includes(tag.id);

                    return (
                        <Pressable
                            key={tag.id}
                            style={[
                                styles.tag,
                                {
                                    backgroundColor: selected
                                        ? tag.color
                                        : '#f2f2f2'
                                }
                            ]}
                            onPress={() => handleToggleTag(tag.id)}
                            disabled={busy || !expanded}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: selected }}
                        >
                            <Text>
                                {expanded && selected ? '✓ ' : ''}
                                {tag.name}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            {expanded && tags.length === 0 && (
                <Text>Create tags from the tag overview.</Text>
            )}

            <Button
                title={expanded ? 'Done' : '+ Tags'}
                onPress={() => setExpanded(!expanded)}
                disabled={busy}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },
    tags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
});