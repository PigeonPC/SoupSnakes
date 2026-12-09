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
    updateItemChecked,
    deleteItem
} from '../services/itemService';
import { auth } from '../firebase';

export default function Checklist({ noteId, busy, onSavingChange }) {
    const [items, setItems] = useState([]);
    const [newItemText, setNewItemText] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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

        if (!text) {
            return;
        }

        const position = items.length === 0
            ? 0
            : items[items.length - 1].position + 1;

        onSavingChange(true);

        try {
            await addItem(noteId, text, position, auth.currentUser.uid);
            setNewItemText('');
        } catch (error) {
            console.error('Unable to add item:', error);
            Alert.alert('Error', 'Unable to add item.');
        } finally {
            onSavingChange(false);
        }
    }

    async function handleToggleItem(item) {
        onSavingChange(true);

        try {
            await updateItemChecked(
                noteId,
                item.id,
                !item.checked,
                auth.currentUser.uid
            );
        } catch (error) {
            console.error('Unable to update item:', error);
            Alert.alert('Error', 'Unable to update item.');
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
                    <Pressable
                        style={[styles.item, styles.itemContent]}
                        onPress={() => handleToggleItem(item)}
                        disabled={busy}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: item.checked }}
                    >
                        <Text style={styles.checkbox}>
                            {item.checked ? '☑' : '☐'}
                        </Text>

                        <Text style={[
                            styles.itemText,
                            item.checked && styles.checkedText
                        ]}>
                            {item.text}
                        </Text>
                    </Pressable>

                    <Button
                        title="Delete"
                        color="#c62828"
                        onPress={() => handleDeleteItem(item.id)}
                        disabled={busy}
                    />
                </View>
            ))}

            <TextInput
                value={newItemText}
                onChangeText={setNewItemText}
                placeholder="New list item..."
                editable={!busy}
            />

            <Button
                title="Add item"
                onPress={handleAddItem}
                disabled={busy || !newItemText.trim()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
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
    itemContent: {
    flex: 1,
},
});