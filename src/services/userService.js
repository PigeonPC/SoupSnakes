import { doc, getDocFromServer } from 'firebase/firestore';
import { database } from '../firebase';

export async function getUserDisplayName(userId) {
    const userRef = doc(database, 'users', userId);
    const snapshot = await getDocFromServer(userRef);

    return snapshot.data()?.displayName ?? 'Unknown user';
}