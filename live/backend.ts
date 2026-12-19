import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export let auth: Auth;
export let db: Firestore;

export function connect(config: FirebaseOptions) {
  const app = initializeApp(config);
  auth = getAuth(app);
  db = getFirestore(app);
}
