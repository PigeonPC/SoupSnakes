import {
    collection,
    onSnapshot,
    query,
    orderBy,
    documentId,
    doc,
    writeBatch,
    serverTimestamp
} from 'firebase/firestore';
import { database } from '../firebase';

export function subscribeToItems(noteId, onItemsChanged, onError) {
    const itemsRef = collection(
        database, 'rooms', 'soupsnakes', 'notes', noteId, 'items'
    );

    const itemsQuery = query(
        itemsRef,
        orderBy('position', 'asc'),
        orderBy(documentId(), 'asc')
    );

    return onSnapshot(itemsQuery, (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id
        }));

        onItemsChanged(items);
    }, onError);
}

export async function updateItemChecked(noteId, itemId, checked, userId) {
    const noteRef = doc(
        database, 'rooms', 'soupsnakes', 'notes', noteId
    );

    const itemRef = doc(noteRef, 'items', itemId);

    const batch = writeBatch(database);

    batch.update(itemRef, {
        checked: checked
    });

    batch.update(noteRef, {
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });

    await batch.commit();
}

export async function addItem(noteId, text, position, userId) {
    const noteRef = doc(
        database, 'rooms', 'soupsnakes', 'notes', noteId
    );

    const itemRef = doc(collection(noteRef, 'items'));
    const batch = writeBatch(database);

    batch.set(itemRef, {
        text: text,
        checked: false,
        position: position
    });

    batch.update(noteRef, {
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });

    await batch.commit();
}

export async function deleteItem(noteId, itemId, userId) {
    const noteRef = doc(
        database, 'rooms', 'soupsnakes', 'notes', noteId
    );

    const itemRef = doc(noteRef, 'items', itemId);
    const batch = writeBatch(database);

    batch.delete(itemRef);

    batch.update(noteRef, {
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });

    await batch.commit();
}