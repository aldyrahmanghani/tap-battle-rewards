import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import {
  isFirebaseEnvConfigured,
  readFirebaseEnv,
  toFirebaseOptions,
} from "../config/firebase-env";

const env = readFirebaseEnv();

export const firebaseConfigured = isFirebaseEnvConfigured(env);

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let googleProvider: GoogleAuthProvider;

if (firebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(toFirebaseOptions(env)) : getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
} else {
  app = {} as FirebaseApp;
  auth = {} as Auth;
  db = {} as Firestore;
  googleProvider = new GoogleAuthProvider();
}

export { app, auth, db, googleProvider };
export default app;
