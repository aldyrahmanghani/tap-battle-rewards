import type { FirebaseOptions } from "firebase/app";

/** Firebase credentials via Vite env (loaded from artifacts/tap-battle/.env). */
export const FIREBASE_ENV_VARS = [
  { name: "VITE_FIREBASE_API_KEY", configKey: "apiKey" },
  { name: "VITE_FIREBASE_AUTH_DOMAIN", configKey: "authDomain" },
  { name: "VITE_FIREBASE_PROJECT_ID", configKey: "projectId" },
  { name: "VITE_FIREBASE_STORAGE_BUCKET", configKey: "storageBucket" },
  { name: "VITE_FIREBASE_MESSAGING_SENDER_ID", configKey: "messagingSenderId" },
  { name: "VITE_FIREBASE_APP_ID", configKey: "appId" },
  { name: "VITE_FIREBASE_MEASUREMENT_ID", configKey: "measurementId" },
] as const;

export type FirebaseEnv = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
};

function envString(value: string | undefined): string {
  if (value === undefined || value === "" || value === "undefined") return "";
  return value;
}

export function readFirebaseEnv(): FirebaseEnv {
  return {
    apiKey: envString(import.meta.env.VITE_FIREBASE_API_KEY),
    authDomain: envString(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
    projectId: envString(import.meta.env.VITE_FIREBASE_PROJECT_ID),
    storageBucket: envString(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: envString(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
    appId: envString(import.meta.env.VITE_FIREBASE_APP_ID),
    measurementId: envString(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID),
  };
}

export function isFirebaseEnvConfigured(env: FirebaseEnv = readFirebaseEnv()): boolean {
  return env.apiKey.length > 0 && env.authDomain.length > 0 && env.projectId.length > 0;
}

/** Options object for `initializeApp` — built only from `import.meta.env`. */
export function toFirebaseOptions(env: FirebaseEnv = readFirebaseEnv()): FirebaseOptions {
  const options: FirebaseOptions = {
    apiKey: env.apiKey,
    authDomain: env.authDomain,
    projectId: env.projectId,
    storageBucket: env.storageBucket,
    messagingSenderId: env.messagingSenderId,
    appId: env.appId,
  };
  if (env.measurementId.length > 0) {
    options.measurementId = env.measurementId;
  }
  return options;
}
