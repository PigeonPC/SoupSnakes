import { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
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

import { Plus, Pencil, Trash2, Check } from 'lucide-react-native';
import { colors } from '../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tagColors = [
    colors.yellow,
    colors.pink,
    colors.green,
    colors.primary,
    '#F4B184',
    '#C5B9E4',
];

export default function TagsScreen() {
    const insets = useSafeAreaInsets();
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
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.text} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Text style={styles.message}>{error}</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={[
                styles.container,
                { paddingBottom: insets.bottom + 16 }
            ]}
            keyboardShouldPersistTaps="handled"
        >
            {form ? (
                <View style={styles.editor}>
                    <Text style={styles.editorTitle}>
                        {form.id ? 'Edit tag' : 'New tag'}
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Tag name..."
                        placeholderTextColor="#8C8075"
                        value={form.name}
                        onChangeText={(name) =>
                            setForm({ ...form, name })
                        }
                        editable={!saving}
                        maxLength={40}
                    />

                    <View style={styles.colorOptions}>
                        {(tagColors.includes(form.color)
                            ? tagColors
                            : [...tagColors, form.color]
                        ).map((option) => (
                            <Pressable
                                key={option}
                                style={[
                                    styles.color,
                                    { backgroundColor: option },
                                    form.color === option &&
                                    styles.selectedColor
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
                            >
                                {form.color === option && (
                                    <Check
                                        size={18}
                                        color={colors.text}
                                    />
                                )}
                            </Pressable>
                        ))}
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            style={[
                                styles.primaryButton,
                                styles.saveButton,
                                (saving || !form.name.trim()) &&
                                styles.disabled
                            ]}
                            onPress={handleSaveTag}
                            disabled={saving || !form.name.trim()}
                            accessibilityRole="button"
                        >
                            <Text style={styles.buttonText}>
                                {saving ? 'Saving...' : 'Save tag'}
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.cancelButton}
                            onPress={() => setForm(null)}
                            disabled={saving}
                            accessibilityRole="button"
                        >
                            <Text style={styles.buttonText}>
                                Cancel
                            </Text>
                        </Pressable>
                    </View>
                </View>
            ) : (
                <Pressable
                    style={styles.primaryButton}
                    onPress={() => setForm({
                        name: '',
                        color: tagColors[0]
                    })}
                    disabled={saving}
                    accessibilityRole="button"
                >
                    <Plus size={22} color={colors.text} />

                    <Text style={styles.buttonText}>
                        New tag
                    </Text>
                </Pressable>
            )}

            <Text style={styles.sectionTitle}>
                Your tags
            </Text>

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

                    <Pressable
                        style={[
                            styles.iconButton,
                            (saving || form !== null) &&
                            styles.disabled
                        ]}
                        onPress={() => setForm(tag)}
                        disabled={saving || form !== null}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${tag.name}`}
                    >
                        <Pencil size={19} color={colors.text} />
                    </Pressable>

                    <Pressable
                        style={[
                            styles.iconButton,
                            (saving || form !== null) &&
                            styles.disabled
                        ]}
                        onPress={() => handleDeleteTag(tag)}
                        disabled={saving || form !== null}
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${tag.name}`}
                    >
                        <Trash2 size={19} color="#A83F36" />
                    </Pressable>
                </View>
            ))}

            {tags.length === 0 && (
                <Text style={styles.message}>
                    No tags yet.
                </Text>
            )}
        </ScrollView>
    );
}



const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        padding: 16,
        gap: 12,
    },
    centered: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    editor: {
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 14,
        padding: 16,
        gap: 16,
    },
    editorTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: colors.text,
    },
    input: {
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 9,
        padding: 12,
        fontSize: 16,
        color: colors.text,
    },
    colorOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
    },
    color: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedColor: {
        borderWidth: 2,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    primaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 10,
        padding: 12,
        minHeight: 48,
        gap: 8,
    },
    saveButton: {
        flex: 1,
    },
    cancelButton: {
        padding: 12,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.text,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
        marginTop: 12,
        marginBottom: 2,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 12,
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
        borderRadius: 10,
    },
    tagColor: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: colors.border,
    },
    tagName: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        fontWeight: '500',
    },
    iconButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabled: {
        opacity: 0.45,
    },
    message: {
        fontSize: 15,
        color: colors.text,
        textAlign: 'center',
        padding: 16,
    },
});
