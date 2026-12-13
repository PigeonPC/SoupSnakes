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
import { Plus, Check } from 'lucide-react-native';
import { colors } from '../theme/colors';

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
                                        : colors.surface
                                }
                            ]}
                            onPress={() => handleToggleTag(tag.id)}
                            disabled={busy || !expanded}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: selected }}
                        >
                            {expanded && selected && (
                                <Check size={14} color={colors.text} />
                            )}

                            <Text style={styles.tagText}>
                                {tag.name}
                            </Text>
                        </Pressable>
                    );
                })}

                <Pressable
                    style={styles.toggleButton}
                    onPress={() => setExpanded(!expanded)}
                    disabled={busy}
                    accessibilityRole="button"
                    accessibilityLabel={expanded ? 'Done' : 'Select tags'}
                >
                    {expanded ? (
                        <Check size={18} color={colors.text} />
                    ) : (
                        <Plus size={18} color={colors.text} />
                    )}
                </Pressable>
            </View>

            {expanded && tags.length === 0 && (
                <Text style={styles.tagText}>
                    Create tags from the tag overview.
                </Text>
            )}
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
        alignItems: 'center',
        gap: 6,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    tagText: {
        fontSize: 13,
        color: colors.text,
    },
    toggleButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
});