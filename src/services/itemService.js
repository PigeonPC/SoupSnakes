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

const notesRef = collection(database, 'rooms', 'soupsnakes', 'notes');

function updateNoteMetadata(batch, noteRef, userId) {
    batch.update(noteRef, {
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });
}

export function subscribeToItems(noteId, onItemsChanged, onError) {
    const noteRef = doc(notesRef, noteId);
    const itemsRef = collection(noteRef, 'items');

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

export async function addItem(noteId, text, position, userId) {
    const noteRef = doc(notesRef, noteId);
    const itemRef = doc(collection(noteRef, 'items'));
    const batch = writeBatch(database);

    batch.set(itemRef, {
        text: text,
        checked: false,
        position: position
    });

    updateNoteMetadata(batch, noteRef, userId);

    await batch.commit();
}

export async function updateItem(noteId, itemId, changes, userId) {
    const noteRef = doc(notesRef, noteId);
    const itemRef = doc(noteRef, 'items', itemId);
    const batch = writeBatch(database);

    batch.update(itemRef, changes);
    updateNoteMetadata(batch, noteRef, userId);

    await batch.commit();
}

export async function deleteItem(noteId, itemId, userId) {
    const noteRef = doc(notesRef, noteId);
    const itemRef = doc(noteRef, 'items', itemId);
    const batch = writeBatch(database);

    batch.delete(itemRef);
    updateNoteMetadata(batch, noteRef, userId);

    await batch.commit();
}