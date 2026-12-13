import { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    Button,
    Pressable,
    ActivityIndicator,
    Alert,
    StyleSheet
} from 'react-native';

import {
    subscribeToItems,
    addItem,
    updateItem,
    deleteItem
} from '../services/itemService';

import { Square, SquareCheck, Trash2, Plus, X } from 'lucide-react-native';
import { colors } from '../theme/colors';

import { auth } from '../firebase';

export default function Checklist({ noteId, busy, onSavingChange }) {
    const [items, setItems] = useState([]);
    const [newItemText, setNewItemText] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        return subscribeToItems(
            noteId,
            (updatedItems) => {
                setItems(updatedItems);
                setLoading(false);
            },
            (error) => {
                console.error('Unable to load items:', error);
                setError('Unable to load checklist.');
                setLoading(false);
            }
        );
    }, [noteId]);

    async function handleAddItem() {
        const text = newItemText.trim();

        if (busy || !text) {
            return;
        }

        const position = items.length === 0
            ? 0
            : items[items.length - 1].position + 1;

        onSavingChange(true);
        setNewItemText('');

        try {
            await addItem(noteId, text, position, auth.currentUser.uid);
        } catch (error) {
            console.error('Unable to add item:', error);
            setNewItemText((current) => current || text);
            Alert.alert('Error', `Unable to add "${text}".`);
        } finally {
            onSavingChange(false);
        }
    }

    async function handleToggleItem(item) {
        onSavingChange(true);

        try {
            await updateItem(
                noteId,
                item.id,
                { checked: !item.checked },
                auth.currentUser.uid
            );
        } catch (error) {
            console.error('Unable to update item:', error);
            Alert.alert('Error', 'Unable to update item.');
        } finally {
            onSavingChange(false);
        }
    }

    async function handleSaveItem() {
        const text = editingItem.text.trim();

        if (busy || !text) {
            return;
        }

        onSavingChange(true);

        try {
            await updateItem(
                noteId,
                editingItem.id,
                { text: text },
                auth.currentUser.uid
            );

            setEditingItem(null);
        } catch (error) {
            console.error('Unable to edit item:', error);
            Alert.alert('Error', 'Unable to edit item.');
        } finally {
            onSavingChange(false);
        }
    }

    async function handleDeleteItem(itemId) {
        onSavingChange(true);

        try {
            await deleteItem(noteId, itemId, auth.currentUser.uid);
        } catch (error) {
            console.error('Unable to delete item:', error);
            Alert.alert('Error', 'Unable to delete item.');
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


    return (
        <View style={styles.container}>
            {items.map((item) => (
                <View key={item.id} style={styles.item}>
                    {editingItem?.id === item.id ? (
                        <>
                            <TextInput
                                style={[
                                    styles.itemContent,
                                    styles.editInput
                                ]}
                                value={editingItem.text}
                                onChangeText={(text) =>
                                    setEditingItem({ ...editingItem, text })
                                }
                                onSubmitEditing={handleSaveItem}
                                returnKeyType="done"
                                editable={!busy}
                                autoFocus
                            />

                            <Pressable
                                style={styles.iconButton}
                                onPress={() => setEditingItem(null)}
                                disabled={busy}
                                accessibilityLabel="Cancel editing"
                            >
                                <X size={20} color={colors.text} />
                            </Pressable>
                        </>
                    ) : (
                        <>
                            <Pressable
                                style={[styles.item, styles.itemContent]}
                                onPress={() => handleToggleItem(item)}
                                onLongPress={() => setEditingItem({
                                    id: item.id,
                                    text: item.text
                                })}
                                disabled={busy || editingItem !== null}
                                accessibilityRole="checkbox"
                                accessibilityState={{ checked: item.checked }}
                                accessibilityHint="Long press to edit"
                            >
                                {item.checked ? (
                                    <SquareCheck size={22} color={colors.text} />
                                ) : (
                                    <Square size={22} color={colors.text} />
                                )}

                                <Text style={[
                                    styles.itemText,
                                    item.checked && styles.checkedText
                                ]}>
                                    {item.text}
                                </Text>
                            </Pressable>

                            <Pressable
                                style={styles.iconButton}
                                onPress={() => handleDeleteItem(item.id)}
                                disabled={busy || editingItem !== null}
                                accessibilityLabel={`Delete ${item.text}`}
                            >
                                <Trash2 size={17} color="#9B7162" />
                            </Pressable>
                        </>
                    )}
                </View>
            ))}

            <View style={styles.newItem}>
                <Plus size={20} color="#827469" />

                <TextInput
                    style={styles.newItemInput}
                    value={newItemText}
                    onChangeText={setNewItemText}
                    placeholder="New list item..."
                    placeholderTextColor="#827469"
                    onSubmitEditing={handleAddItem}
                    returnKeyType="send"
                    submitBehavior="submit"
                    editable={!busy}
                />
            </View>
        </View>
    );

}

const styles = StyleSheet.create({
    container: {
        gap: 4,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: 42,
    },
    itemText: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
    },
    checkedText: {
        textDecorationLine: 'line-through',
        color: '#827469',
    },
    itemContent: {
        flex: 1,
    },
    iconButton: {
        width: 40,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    editInput: {
        fontSize: 16,
        color: colors.text,
        borderBottomWidth: 1,
        borderColor: colors.border,
        paddingVertical: 8,
    },
    newItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    newItemInput: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
        minHeight: 44,
        paddingVertical: 8,
    },
});