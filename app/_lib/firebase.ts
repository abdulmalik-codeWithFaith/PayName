import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import { Auth, connectAuthEmulator, getAuth } from "firebase/auth";
import { Functions, connectFunctionsEmulator, getFunctions } from "firebase/functions";

// Values come from .env.local (see .env.example). They must be written out like this for Next.js to include them.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

export const isConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let authInstance: Auth | undefined;
let functionsInstance: Functions | undefined;

function app(): FirebaseApp {
  return getApps().length ? getApp() : initializeApp(config);
}

/** Created on first use, so pages still build when the keys are missing. */
export function auth(): Auth {
  if (!authInstance) {
    authInstance = getAuth(app());
    if (useEmulators) {
      try { connectAuthEmulator(authInstance, "http://127.0.0.1:9099", { disableWarnings: true }); } catch { /* already connected */ }
    }
  }
  return authInstance;
}

export function functions(): Functions {
  if (!functionsInstance) {
    functionsInstance = getFunctions(app(), "us-central1"); // must match the region in functions/src/index.ts
    if (useEmulators) {
      try { connectFunctionsEmulator(functionsInstance, "127.0.0.1", 5001); } catch { /* already connected */ }
    }
  }
  return functionsInstance;
}