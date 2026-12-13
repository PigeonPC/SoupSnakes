import { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    Button,
    Alert,
    ActivityIndicator,
    ScrollView,
    StyleSheet
} from 'react-native';
import {
    subscribeToTags,
    createTag,
    updateTag,
    deleteTag
} from '../services/tagService';
import { auth } from '../firebase';

const colors = [
    '#F5C2C7',
    '#C8DDB5',
    '#F5D99A',
    '#BCD9EE',
    '#D9C5EC',
    '#E3D5C5'
];

export default function TagsScreen() {
    const [tags, setTags] = useState([]);
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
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

    async function handleSaveTag() {
        const name = form.name.trim();

        if (saving || !name) {
            return;
        }

        const duplicate = tags.some(
            (tag) => tag.id !== form.id &&
                tag.name.toLowerCase() === name.toLowerCase()
        );

        if (duplicate) {
            Alert.alert('Tag already exists');
            return;
        }

        setSaving(true);

        try {
            if (form.id) {
                await updateTag(form.id, name, form.color);
            } else {
                await createTag(name, form.color);
            }

            setForm(null);
        } catch (error) {
            console.error('Unable to save tag:', error);
            Alert.alert('Error', 'Unable to save tag.');
        } finally {
            setSaving(false);
        }
    }

    function handleDeleteTag(tag) {
        Alert.alert(
            'Delete tag',
            `Delete "${tag.name}" from all notes? The notes will not be deleted.`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel'
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setSaving(true);

                        try {
                            await deleteTag(
                                tag.id,
                                auth.currentUser.uid
                            );
                        } catch (error) {
                            console.error('Unable to delete tag:', error);
                            Alert.alert('Error', 'Unable to delete tag.');
                        } finally {
                            setSaving(false);
                        }
                    }
                }
            ]
        );
    }

    if (loading) {
        return <ActivityIndicator size="large" />;
    }

    if (error) {
        return <Text>{error}</Text>;
    }

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >
            {form ? (
                <View style={styles.editor}>
                    <Text>
                        {form.id ? 'Edit tag' : 'New tag'}
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Tag name..."
                        value={form.name}
                        onChangeText={(name) =>
                            setForm({ ...form, name })
                        }
                        editable={!saving}
                        maxLength={40}
                    />

                    <View style={styles.colors}>
                        {colors.map((option) => (
                            <Pressable
                                key={option}
                                style={[
                                    styles.color,
                                    { backgroundColor: option },
                                    form.color === option && styles.selectedColor
                                ]}
                                onPress={() =>
                                    setForm({ ...form, color: option })
                                }
                                disabled={saving}
                                accessibilityLabel={`Color ${option}`}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: form.color === option
                                }}
                            />
                        ))}
                    </View>

                    <Button
                        title={saving ? 'Saving...' : 'Save tag'}
                        onPress={handleSaveTag}
                        disabled={saving || !form.name.trim()}
                    />

                    <Button
                        title="Cancel"
                        onPress={() => setForm(null)}
                        disabled={saving}
                    />
                </View>
            ) : (
                <Button
                    title="New tag"
                    onPress={() => setForm({
                        name: '',
                        color: colors[0]
                    })}
                    disabled={saving}
                />
            )}

            {tags.map((tag) => (
                <View key={tag.id} style={styles.tag}>
                    <View
                        style={[
                            styles.tagColor,
                            { backgroundColor: tag.color }
                        ]}
                    />

                    <Text style={styles.tagName}>
                        {tag.name}
                    </Text>

                    <Button
                        title="Edit"
                        onPress={() => setForm(tag)}
                        disabled={saving || form !== null}
                    />

                    <Button
                        title="Delete"
                        color="#c62828"
                        onPress={() => handleDeleteTag(tag)}
                        disabled={saving || form !== null}
                    />
                </View>
            ))}

            {tags.length === 0 && (
                <Text>No tags yet.</Text>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        padding: 16,
        gap: 16,
    },
    editor: {
        gap: 12,
    },
    input: {
        borderBottomWidth: 1,
        borderColor: '#ccc',
        padding: 8,
        fontSize: 16,
    },
    colors: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    color: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedColor: {
        borderColor: '#333',
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
    },
    tagColor: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    tagName: {
        flex: 1,
        fontSize: 16,
    },
});

