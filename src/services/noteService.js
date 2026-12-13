import {
    collection,
    addDoc,
    serverTimestamp,
    onSnapshot,
    query,
    orderBy,
    doc,
    updateDoc,
    getDocsFromServer,
    runTransaction
} from 'firebase/firestore';
import { database } from '../firebase';

const notesRef = collection(database, 'rooms', 'soupsnakes', 'notes');

export async function createNote(title, text, userId) {
    return await addDoc(notesRef, {
        title: title,
        text: text,
        tagIds: [],
        favoritedBy: [],
        imagePaths: [],
        createdBy: userId,
        createdAt: serverTimestamp(),
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });
}

export function subscribeToNotes(onNotesChanged, onError) {
    const notesQuery = query(notesRef, orderBy('updatedAt', 'desc'));

    return onSnapshot(notesQuery, (snapshot) => {
        const notes = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id
        }));

        onNotesChanged(notes);
    }, onError);
}

export function subscribeToNote(noteId, onNoteChanged, onError) {
    const noteRef = doc(notesRef, noteId);

    return onSnapshot(noteRef, (snapshot) => {
        if (snapshot.exists()) {
            onNoteChanged({
                ...snapshot.data(),
                id: snapshot.id
            });
        } else {
            onNoteChanged(null);
        }
    }, onError);
}

export async function updateNote(noteId, changes, userId) {
    const noteRef = doc(notesRef, noteId);

    await updateDoc(noteRef, {
        ...changes,
        updatedBy: userId,
        updatedAt: serverTimestamp()
    });
}

export async function deleteNote(noteId) {
    const noteRef = doc(notesRef, noteId);
    const itemsRef = collection(noteRef, 'items');

    await runTransaction(database, async (transaction) => {
        const noteSnapshot = await transaction.get(noteRef);

        if (!noteSnapshot.exists()) {
            return;
        }

        const itemsSnapshot = await getDocsFromServer(itemsRef);

        itemsSnapshot.forEach((item) => {
            transaction.delete(item.ref);
        });

        transaction.delete(noteRef);
    });
}