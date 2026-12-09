import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyDc5z3mAb0xkU4g-Meg2mD_uxIRrNlezZs",
    authDomain: "soupsnakes-20984.firebaseapp.com",
    projectId: "soupsnakes-20984",
    storageBucket: "soupsnakes-20984.firebasestorage.app",
    messagingSenderId: "200488344261",
    appId: "1:200488344261:web:51c159659c4fb6cca26eac"
};

const app = initializeApp(firebaseConfig);
const database = getFirestore(app);

const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

export { app, database, auth };