import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, signInAnonymously } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, addDoc, collection, getDoc, updateDoc, deleteDoc, terminate } from 'firebase/firestore';
import assert from 'node:assert/strict';

if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8080' ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9099') {
  throw new Error('Run with the local emulators only.');
}
const app = initializeApp({ projectId: 'demo-portfolio', apiKey: 'test' });
const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
const db = getFirestore(app);
connectFirestoreEmulator(db, '127.0.0.1', 8080);
const denied = promise => assert.rejects(promise, { code: 'permission-denied' });
try {
  const { user } = await signInAnonymously(auth);
  const movie = { title: 'Moon', genre: 'Sci-fi', year: 2009, userId: user.uid, rating: 0, posterUrl: '' };
  const movies = collection(db, 'movies');
  const doc = await addDoc(movies, movie);
  await updateDoc(doc, { rating: 4 });
  assert.equal((await getDoc(doc)).data().rating, 4);
  await denied(updateDoc(doc, { rating: 6 }));
  await denied(updateDoc(doc, { userId: 'other' }));
  await auth.signOut();
  await denied(getDoc(doc));
  await signInAnonymously(auth);
  await denied(addDoc(movies, movie));
  await denied(getDoc(doc));
  await denied(updateDoc(doc, { rating: 2 }));
  await denied(deleteDoc(doc));
  console.log('Firestore owner and isolation checks passed');
} finally {
  await terminate(db);
  await deleteApp(app);
}
