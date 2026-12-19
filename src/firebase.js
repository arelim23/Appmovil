import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDo3PFX9o7AqO-cskU81upsMyLApoclxvU',
  authDomain: 'spendsmart-5d3af.firebaseapp.com',
  projectId: 'spendsmart-5d3af',
  storageBucket: 'spendsmart-5d3af.firebasestorage.app',
  messagingSenderId: '141946064474',
  appId: '1:141946064474:web:39b2c0698001c142409263',
};

export const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);
