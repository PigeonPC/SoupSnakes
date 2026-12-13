import {
    collection,
    addDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    where,
    updateDoc,
    getDocsFromServer,
    writeBatch,
    serverTimestamp,
    arrayUnion,
    arrayRemove
} from 'firebase/firestore';
import { database } from '../firebase';
import { updateNote } from './noteService';

const tagsRef = collection(database, 'rooms', 'soupsnakes', 'tags');
const notesRef = collection(database, 'rooms', 'soupsnakes', 'notes');

export function subscribeToTags(onTagsChanged, onError) {
    const tagsQuery = query(tagsRef, orderBy('name', 'asc'));

    return onSnapshot(tagsQuery, (snapshot) => {
        const tags = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id
        }));

        onTagsChanged(tags);
    }, onError);
}

export async function createTag(name, color) {
    await addDoc(tagsRef, {
        name: name,
        color: color
    });
}

export async function updateTag(tagId, name, color) {
    const tagRef = doc(tagsRef, tagId);

    await updateDoc(tagRef, {
        name: name,
        color: color
    });
}

export async function deleteTag(tagId, userId) {
    const tagRef = doc(tagsRef, tagId);

    const notesQuery = query(
        notesRef,
        where('tagIds', 'array-contains', tagId)
    );

    const snapshot = await getDocsFromServer(notesQuery);
    const batch = writeBatch(database);

    snapshot.forEach((note) => {
        batch.update(note.ref, {
            tagIds: arrayRemove(tagId),
            updatedBy: userId,
            updatedAt: serverTimestamp()
        });
    });

    batch.delete(tagRef);

    await batch.commit();
}

export async function setTagSelected(noteId, tagId, selected, userId) {
    await updateNote(noteId, {
        tagIds: selected ? arrayUnion(tagId) : arrayRemove(tagId)
    }, userId);
}