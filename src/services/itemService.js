import {
    collection,
    onSnapshot,
    query,
    orderBy,
    documentId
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