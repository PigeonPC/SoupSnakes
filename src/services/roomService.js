import { doc, getDocFromServer } from 'firebase/firestore';
import { database } from '../firebase';

export async function getRoom() {
    const roomRef = doc(database, 'rooms', 'soupsnakes');
    const snapshot = await getDocFromServer(roomRef);

    if (!snapshot.exists()) {
        throw new Error('Room not found.');
    }

    return snapshot.data();
}