import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
console.log('Initializing Firestore with Project ID:', firebaseConfig.projectId, 'and Database ID:', firebaseConfig.firestoreDatabaseId);

let dbInstance;
try {
  // Try to initialize with the named database from config
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
} catch (e) {
  console.warn('Failed to initialize named Firestore database, falling back to default:', e);
  dbInstance = getFirestore(app);
}

export const db = dbInstance;
export const auth = getAuth();
